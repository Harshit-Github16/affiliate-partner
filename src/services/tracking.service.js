import {
  ATTRIBUTION_MODELS,
  CODE_PRIORITY_POLICIES,
  COMPANY_STATUS,
  PARTNERSHIP_STATUS,
} from '@/lib/constants';
import { safeCompare, sha256, signHmacSha256, decryptString } from '@/lib/crypto';
import {
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '@/lib/errors';
import { connectDB } from '@/lib/mongodb';
import { toMinorUnits } from '@/utils/money';
import {
  ApiKey,
  CommissionRule,
  Company,
  CompanyProgram,
  Conversion,
  Coupon,
  Customer,
  IntegrationLog,
  Partnership,
  ReferralAttribution,
  ReferralCode,
  User,
} from '@/models';
import { processConversionCommission } from './commission.service';

export async function logIntegration({
  companyId,
  direction,
  endpoint,
  method,
  eventId = null,
  statusCode,
  success,
  errorMessage = '',
  ipAddress = '',
  latencyMs = 0,
  requestSummary = {},
}) {
  if (!companyId) return;
  try {
    await IntegrationLog.create({
      companyId,
      direction,
      endpoint,
      method,
      eventId,
      statusCode,
      success,
      errorMessage,
      ipAddress,
      latencyMs,
      requestSummary, }); } catch (err) {
    console.error('[IntegrationLog Error]', err?.message); }
}

export async function authenticatePublishableOrSecretKey(req, bodyProjectKey = null) {
  await connectDB();
  const projectKey =
    req.headers.get('x-project-key') ||
    bodyProjectKey ||
    (req.headers.get('authorization')?.startsWith('Bearer pk_')
      ? req.headers.get('authorization').slice(7).trim()
      : null);

  const secretKey = req.headers.get('x-api-key') ||
    (req.headers.get('authorization')?.startsWith('Bearer sk_')
      ? req.headers.get('authorization').slice(7).trim()
      : null);

  let keyDoc = null;
  if (secretKey) {
    keyDoc = await ApiKey.findOne({ secretKeyHash: sha256(secretKey), isActive: true }).lean(); } else if (projectKey) {
    keyDoc = await ApiKey.findOne({ publishableKey: projectKey, isActive: true }).lean(); }

  if (!keyDoc) {
    throw new UnauthorizedError('Invalid or inactive project/API key'); }

  const company = await Company.findById(keyDoc.companyId).lean();
  if (!company) {
    throw new NotFoundError('Company not found'); }
  if (company.status !== COMPANY_STATUS.ACTIVE) {
    throw new ForbiddenError('Company account is not active'); }

  await ApiKey.updateOne({ _id: keyDoc._id }, { $set: { lastUsedAt: new Date() } });
  return { company, keyDoc };
}

export async function authenticateS2SRequest(req, rawBodyText) {
  await connectDB();
  const apiKeyHeader =
    req.headers.get('x-api-key') ||
    (req.headers.get('authorization')?.startsWith('Bearer ')
      ? req.headers.get('authorization').slice(7).trim()
      : null);

  if (!apiKeyHeader) {
    throw new UnauthorizedError('Missing X-API-Key header'); }

  const keyDoc = await ApiKey.findOne({
    secretKeyHash: sha256(apiKeyHeader),
    isActive: true, }).select('+secretKeyEncrypted');

  if (!keyDoc) {
    throw new UnauthorizedError('Invalid or revoked Secret API Key'); }

  const company = await Company.findById(keyDoc.companyId).lean();
  if (!company) {
    throw new NotFoundError('Company not found'); }
  if (company.status !== COMPANY_STATUS.ACTIVE) {
    throw new ForbiddenError('Company account is not active'); }

  // Verify HMAC Signature: X-GrowPartner-Signature: t=1700000000,v1=<hex>
  const sigHeader = req.headers.get('x-growpartner-signature');
  if (!sigHeader) {
    throw new UnauthorizedError('Missing X-GrowPartner-Signature header'); }

  const parts = Object.fromEntries(
    sigHeader.split(',').map((kv) => {
      const idx = kv.indexOf('=');
      return idx > -1 ? [kv.slice(0, idx).trim(), kv.slice(idx + 1).trim()] : [kv.trim(), '']; })
  );

  const timestamp = Number(parts.t);
  const signature = parts.v1;
  if (!Number.isFinite(timestamp) || !signature) {
    throw new UnauthorizedError('Malformed signature header'); }

  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - timestamp) > 300) {
    throw new UnauthorizedError('Request timestamp outside 5-minute replay window'); }

  const secretKey = decryptString(keyDoc.secretKeyEncrypted);
  const expectedSig = signHmacSha256(secretKey, `${timestamp}.${rawBodyText}`);
  if (!safeCompare(signature, expectedSig)) {
    throw new UnauthorizedError('Invalid HMAC signature'); }

  keyDoc.lastUsedAt = new Date();
  await keyDoc.save();

  return { company, keyDoc };
}

export async function validateActiveReferralCode({ companyId, code }) {
  await connectDB();
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) {
    throw new ValidationError('Referral code is required'); }

  const company = await Company.findById(companyId).lean();
  if (!company || company.status !== COMPANY_STATUS.ACTIVE) {
    throw new ForbiddenError('Company is not active'); }

  const codeDoc = await ReferralCode.findOne({ companyId, code: normalized }).lean();
  if (!codeDoc) {
    throw new NotFoundError('Referral code not found'); }
  if (!codeDoc.isActive) {
    throw new ValidationError('Referral code is inactive'); }
  if (codeDoc.expiresAt && new Date(codeDoc.expiresAt) <= new Date()) {
    throw new ValidationError('Referral code has expired'); }
  if (codeDoc.maxUses && codeDoc.usageCount >= codeDoc.maxUses) {
    throw new ValidationError('Referral code usage limit reached'); }

  const partnership = await Partnership.findById(codeDoc.partnershipId).lean();
  if (!partnership || partnership.status !== PARTNERSHIP_STATUS.ACTIVE) {
    throw new ForbiddenError('Affiliate partnership is not active'); }

  const affiliateUser = await User.findById(codeDoc.affiliateUserId).select('email status name').lean();
  if (!affiliateUser || affiliateUser.status !== 'active') {
    throw new ForbiddenError('Affiliate account is not active'); }

  return { company, codeDoc, partnership, affiliateUser };
}

export async function getAttributionPlanContext({ company, partnership, affiliateUserId }) {
  const now = new Date();
  const [programs, rules, coupon] = await Promise.all([
    CompanyProgram.find({ companyId: company._id, isActive: true })
      .sort({ isDefault: -1, createdAt: 1 })
      .lean(),
    CommissionRule.find({
      companyId: company._id,
      isActive: true,
      $or: [{ partnershipId: partnership._id }, { partnershipId: null }],
    })
      .sort({ priority: -1, createdAt: -1 })
      .lean(),
    Coupon.findOne({
      companyId: company._id,
      isActive: true,
      $or: [
        { assignedPartnershipId: partnership._id },
        { assignedAffiliateUserId: affiliateUserId },
      ],
      $and: [
        { $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] },
        {
          $or: [
            { usageLimit: null },
            { $expr: { $lt: ['$usageCount', '$usageLimit'] } },
          ],
        },
      ],
    })
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const matchedProgram =
    programs.find((p) => partnership.programId && String(p._id) === String(partnership.programId)) ||
    programs.find((p) => p.isDefault) ||
    programs[0] ||
    null;

  const override = partnership.commissionOverride;
  const program = matchedProgram
    ? {
        id: String(matchedProgram._id),
        name: matchedProgram.name,
        description: matchedProgram.description || '',
        planId: matchedProgram.planId || null,
        commissionType: override?.commissionType || matchedProgram.commissionType,
        commissionValue: override?.commissionValue ?? matchedProgram.commissionValue,
        eligibleEvents: matchedProgram.eligibleEvents || ['purchase', 'renewal'],
      }
    : override?.commissionType
      ? {
          id: null,
          name: `${company.name} Partner Program`,
          description: '',
          planId: null,
          commissionType: override.commissionType,
          commissionValue: override.commissionValue,
          eligibleEvents: ['purchase', 'renewal'],
        }
      : null;

  const plans = [
    ...programs
      .filter((p) => p.planId)
      .map((p) => ({
        planId: p.planId,
        name: p.name,
        source: 'program',
        eventType: 'all',
        commissionType: p.commissionType,
        commissionValue: p.commissionValue,
      })),
    ...rules
      .filter((r) => r.planId)
      .map((r) => ({
        planId: r.planId,
        name: r.name,
        source: 'commission_rule',
        eventType: r.eventType,
        commissionType: r.commissionType,
        commissionValue: r.commissionValue,
      })),
  ];

  return {
    company: {
      id: String(company._id),
      name: company.name,
      currency: company.settings?.defaultCurrency || 'INR',
    },
    program,
    plans,
    coupon: coupon
      ? {
          code: coupon.code,
          description: coupon.description || '',
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          planRestrictions: coupon.planRestrictions || [],
          expiresAt: coupon.expiresAt || null,
        }
      : null,
  };
}

function normalizePlanDetails(plan, defaultCurrency = 'INR') {
  if (!plan || (!plan.id && !plan.name && !plan.billingCycle)) return null;
  const originalPriceMinor = plan.originalPriceMinor ?? null;
  let discountMinor = plan.discountMinor ?? null;
  let payableAmountMinor = plan.payableAmountMinor ?? plan.amountMinor ?? null;

  if (originalPriceMinor != null && discountMinor != null && payableAmountMinor == null) {
    payableAmountMinor = Math.max(0, originalPriceMinor - discountMinor);
  } else if (originalPriceMinor != null && payableAmountMinor != null && discountMinor == null) {
    discountMinor = Math.max(0, originalPriceMinor - payableAmountMinor);
  }

  const hasPricing =
    originalPriceMinor != null || discountMinor != null || payableAmountMinor != null;

  return {
    id: plan.id || '',
    name: plan.name || '',
    billingCycle: plan.billingCycle || '',
    ...(plan.orderId ? { orderId: plan.orderId } : {}),
    ...(hasPricing
      ? {
          originalPriceMinor,
          discountMinor,
          payableAmountMinor,
          currency: plan.currency || defaultCurrency || 'INR',
        }
      : plan.currency
        ? { currency: plan.currency }
        : {}),
    ...(plan.startsAt ? { startsAt: plan.startsAt } : {}),
    ...(plan.endsAt ? { endsAt: plan.endsAt } : {}),
  };
}

export async function recordSdkAttribution({
  company,
  visitorId,
  code,
  source = 'link',
  landingUrl = '',
  referrerUrl = '',
  plan = null,
  ipAddress = '',
  userAgent = '',
}) {
  const { codeDoc, partnership } = await validateActiveReferralCode({
    companyId: company._id,
    code, });

  const windowDays = company.settings?.attributionWindowDays || 30;
  const attributionModel = company.settings?.attributionModel || ATTRIBUTION_MODELS.LAST_CLICK;
  const expiresAt = new Date(Date.now() + windowDays * 24 * 60 * 60 * 1000);
  const planContext = await getAttributionPlanContext({
    company,
    partnership,
    affiliateUserId: codeDoc.affiliateUserId,
  });

  const normalizedPlan = normalizePlanDetails(plan, company.settings?.defaultCurrency || 'INR');

  if (attributionModel === ATTRIBUTION_MODELS.FIRST_CLICK) {
    const existingFirst = await ReferralAttribution.findOne({
      companyId: company._id,
      visitorId,
      expiresAt: { $gt: new Date() }, })
      .sort({ attributedAt: 1 })
      .lean();

    if (existingFirst && source === 'link') {
      if (normalizedPlan) {
        await ReferralAttribution.updateOne(
          { _id: existingFirst._id },
          { $set: { plan: normalizedPlan } }
        );
      }
      const existingPlan = existingFirst.plan?.name || existingFirst.plan?.id
        ? existingFirst.plan
        : null;
      return {
        attributed: true,
        preservedFirstClick: true,
        attributionId: String(existingFirst._id),
        code: existingFirst.code,
        source: existingFirst.source,
        expiresAt: existingFirst.expiresAt,
        plan: normalizedPlan || existingPlan,
        ...planContext, }; } }

  const attribution = await ReferralAttribution.create({
    companyId: company._id,
    visitorId,
    affiliateUserId: codeDoc.affiliateUserId,
    partnershipId: partnership._id,
    referralCodeId: codeDoc._id,
    code: codeDoc.code,
    source,
    attributionModel,
    ipHash: ipAddress ? sha256(ipAddress) : '',
    userAgent: userAgent.slice(0, 300),
    landingUrl: landingUrl.slice(0, 500),
    referrerUrl: referrerUrl.slice(0, 500),
    ...(normalizedPlan ? { plan: normalizedPlan } : {}),
    attributedAt: new Date(),
    expiresAt, });

  if (source === 'link') {
    await ReferralCode.updateOne({ _id: codeDoc._id }, { $inc: { clicksCount: 1 } }); }

  return {
    attributed: true,
    attributionId: String(attribution._id),
    code: codeDoc.code,
    source,
    expiresAt,
    plan: normalizedPlan,
    ...planContext, };
}

export async function trackCustomerSignup({ company, input }) {
  await connectDB();

  // Prevent duplicate customer attribution
  const existingCustomer = await Customer.findOne({
    companyId: company._id,
    externalCustomerId: input.customerId, }).lean();

  const defaultCurrency = company.settings?.defaultCurrency || 'INR';

  if (existingCustomer) {
    if (input.currentPlan?.name) {
      const normalizedCurrentPlan = normalizePlanDetails(input.currentPlan, defaultCurrency);
      await Customer.updateOne({ _id: existingCustomer._id }, { $set: {
        currentPlan: { ...normalizedCurrentPlan, syncedAt: new Date() },
      } });
    }
    return {
      duplicatePrevented: true,
      customer: existingCustomer, }; }

  let linkAttribution = null;
  if (input.visitorId) {
    const sortDir =
      company.settings?.attributionModel === ATTRIBUTION_MODELS.FIRST_CLICK ? 1 : -1;
    linkAttribution = await ReferralAttribution.findOne({
      companyId: company._id,
      visitorId: input.visitorId,
      expiresAt: { $gt: new Date() }, })
      .sort({ attributedAt: sortDir })
      .lean(); }

  const manualCodeStr = input.manualPromoCode || null;
  const linkCodeStr = input.referralCode || linkAttribution?.code || null;

  let winningCodeStr = null;
  let winningSource = 'link';

  const policy = company.settings?.codePriority || CODE_PRIORITY_POLICIES.MANUAL_OVER_LINK;
  if (manualCodeStr && linkCodeStr) {
    if (policy === CODE_PRIORITY_POLICIES.MANUAL_OVER_LINK) {
      winningCodeStr = manualCodeStr;
      winningSource = 'manual_promo'; } else {
      winningCodeStr = linkCodeStr;
      winningSource = 'link'; } } else if (manualCodeStr) {
    winningCodeStr = manualCodeStr;
    winningSource = 'manual_promo'; } else if (linkCodeStr) {
    winningCodeStr = linkCodeStr;
    winningSource = linkAttribution?.source || 'link'; } else {
    throw new ValidationError('No referral code or active attribution found for customer'); }

  const { codeDoc, partnership, affiliateUser } = await validateActiveReferralCode({
    companyId: company._id,
    code: winningCodeStr, });

  // Self-referral prevention
  if (
    (input.email && affiliateUser.email && input.email.toLowerCase() === affiliateUser.email.toLowerCase()) ||
    input.customerId === String(affiliateUser._id)
  ) {
    throw new ForbiddenError('Self-referrals are not permitted'); }

  const effectiveCurrentPlan = input.currentPlan?.name
    ? { ...normalizePlanDetails(input.currentPlan, defaultCurrency), syncedAt: new Date() }
    : linkAttribution?.plan?.name
      ? {
          ...normalizePlanDetails(linkAttribution.plan, defaultCurrency),
          syncedAt: new Date(),
        }
      : null;

  const customer = await Customer.create({
    companyId: company._id,
    externalCustomerId: input.customerId,
    email: input.email || '',
    name: input.name || '',
    affiliateUserId: codeDoc.affiliateUserId,
    partnershipId: partnership._id,
    referralCodeId: codeDoc._id,
    referralCode: codeDoc.code,
    attributionSource: winningSource,
    attributedAt: new Date(),
    ...(effectiveCurrentPlan ? { currentPlan: effectiveCurrentPlan } : {}), });

  await ReferralCode.updateOne({ _id: codeDoc._id }, { $inc: { usageCount: 1 } });

  if (input.visitorId) {
    await ReferralAttribution.updateMany(
      { companyId: company._id, visitorId: input.visitorId, externalCustomerId: null },
      { $set: { externalCustomerId: input.customerId } }
    ); }

  return {
    duplicatePrevented: false,
    customer, };
}

export async function processS2SConversion({ company, input, rawBody }) {
  await connectDB();

  // Idempotency check using (companyId, eventId)
  const existing = await Conversion.findOne({
    companyId: company._id,
    eventId: input.eventId, }).lean();

  if (existing) {
    return {
      idempotent: true,
      conversion: existing, }; }

  let customer = await Customer.findOne({
    companyId: company._id,
    externalCustomerId: input.customerId, });

  // A first purchase may arrive before signup attribution. Referral links send
  // referralCode, while checkout-entered affiliate promo codes arrive as
  // couponCode. Both still pass company-scoped referral-code validation in
  // trackCustomerSignup, so ordinary store coupons cannot create attribution.
  if (!customer && (input.referralCode || input.couponCode)) {
    const signupResult = await trackCustomerSignup({
      company,
      input: {
        customerId: input.customerId,
        ...(input.referralCode
          ? { referralCode: input.referralCode }
          : { manualPromoCode: input.couponCode }),
        ...(input.customer?.email ? { email: input.customer.email } : {}),
        ...(input.customer?.name ? { name: input.customer.name } : {}), }, });
    customer = signupResult.customer; }

  if (!customer) {
    throw new NotFoundError('No attributed referral found for this customerId'); }

  const partnership = await Partnership.findById(customer.partnershipId).lean();
  if (!partnership || (partnership.status !== PARTNERSHIP_STATUS.ACTIVE && input.eventType === 'purchase')) {
    throw new ForbiddenError('Affiliate partnership is not active for this conversion'); }

  const amountMinor =
    input.amountMinor != null
      ? input.amountMinor
      : input.amountPaid != null
      ? toMinorUnits(input.amountPaid)
      : 0;

  if (input.originalPriceMinor != null && input.originalPriceMinor < amountMinor) {
    throw new ValidationError('Original price is less than paid amount');
  }
  if (input.discountMinor != null &&
      (input.originalPriceMinor == null || input.originalPriceMinor - input.discountMinor !== amountMinor)) {
    throw new ValidationError('Purchase amounts are inconsistent');
  }

  const refundedAmountMinor =
    input.refundAmountMinor != null
      ? input.refundAmountMinor
      : input.refundAmount != null
      ? toMinorUnits(input.refundAmount)
      : 0;


  const conversion = await Conversion.create({
    companyId: company._id,
    eventId: input.eventId,
    customerId: customer._id,
    externalCustomerId: input.customerId,
    affiliateUserId: customer.affiliateUserId,
    partnershipId: customer.partnershipId,
    referralCodeId: customer.referralCodeId,
    referralCode: customer.referralCode,
    eventType: input.eventType,
    paymentStatus: input.paymentStatus,
    amountMinor,
    originalPriceMinor: input.originalPriceMinor ?? null,
    discountMinor: input.discountMinor ?? null,
    refundedAmountMinor,
    currency: input.currency || company.settings?.defaultCurrency || 'INR',
    couponCode: input.couponCode || null,
    plan: input.plan || { id: '', name: '', billingCycle: '' },
    rawPayloadHash: sha256(rawBody || JSON.stringify(input)),
    occurredAt: input.occurredAt ? new Date(input.occurredAt) : new Date(), });

  if (
    (input.eventType === 'purchase' || input.eventType === 'renewal') &&
    input.paymentStatus === 'paid'
  ) {
    await Customer.updateOne(
      { _id: customer._id },
      {
        $set: {
          firstConversionAt: customer.firstConversionAt || conversion.occurredAt,
          ...(input.plan?.name
            ? {
                currentPlan: {
                  id: input.plan.id || '',
                  name: input.plan.name,
                  billingCycle: input.plan.billingCycle || '',
                  orderId: input.eventId,
                  originalPriceMinor: conversion.originalPriceMinor ?? null,
                  discountMinor: conversion.discountMinor ?? null,
                  payableAmountMinor: conversion.amountMinor,
                  currency: conversion.currency,
                  startsAt: conversion.occurredAt,
                  syncedAt: new Date(),
                },
              }
            : {}),
        },
        $inc: { totalRevenueMinor: amountMinor, totalConversions: 1 }, }
    ); }

  const ledgerEntry = await processConversionCommission({ conversion, company });

  return {
    idempotent: false,
    conversion,
    ledgerEntry, };
}
