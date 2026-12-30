import {
  APPLICATION_STATUS,
  COMMISSION_STATUS,
  PARTNERSHIP_STATUS,
  ROLES,
  USER_STATUS,
} from '@/lib/constants';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '@/lib/errors';
import { connectDB } from '@/lib/mongodb';
import { enqueueEmailJob } from '@/jobs/queues';
import { buildPaginationMeta, escapeRegex } from '@/utils/pagination';
import {
  AffiliateApplication,
  AffiliateProfile,
  ApiKey,
  AuthToken,
  CommissionLedger,
  CommissionRule,
  Company,
  CompanyProgram,
  Conversion,
  Coupon,
  Customer,
  IntegrationLog,
  Partnership,
  PayoutRequest,
  ReferralCode,
  User,
} from '@/models';
import { recordAuditLog } from './audit.service';
import { createNotification } from './notification.service';
import { formatApiKeyForAuthorizedOwner, provisionApiKeyForCompany } from './integration.service';
import { issueAccountInvite } from './auth.service';

export async function getCompanyDashboard(companyId) {
  await connectDB();
  const company = await Company.findById(companyId).lean();
  if (!company) throw new NotFoundError('Company not found');

  const [
    totalAffiliates,
    activeAffiliates,
    pendingApplications,
    totalCustomers,
    totalClicksAgg,
    totalConversions,
    commissionAgg,
    monthlyPerformance,
    recentConversions,
  ] = await Promise.all([
    Partnership.countDocuments({ companyId }),
    Partnership.countDocuments({ companyId, status: PARTNERSHIP_STATUS.ACTIVE }),
    AffiliateApplication.countDocuments({ companyId, status: APPLICATION_STATUS.PENDING }),
    Customer.countDocuments({ companyId }),
    ReferralCode.aggregate([
      { $match: { companyId: company._id } },
      { $group: { _id: null, clicks: { $sum: '$clicksCount' } } },
    ]),
    Conversion.countDocuments({
      companyId,
      eventType: { $in: ['purchase', 'renewal'] },
      paymentStatus: 'paid', }),
    CommissionLedger.aggregate([
      { $match: { companyId: company._id, direction: 'credit' } },
      { $group: { _id: '$status', totalMinor: { $sum: '$amountMinor' } } },
    ]),
    Conversion.aggregate([
      {
        $match: {
          companyId: company._id,
          eventType: { $in: ['purchase', 'renewal'] },
          paymentStatus: 'paid',
          occurredAt: { $gte: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) }, }, },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$occurredAt' } },
          conversions: { $sum: 1 },
          revenueMinor: { $sum: '$amountMinor' }, }, },
      { $sort: { _id: 1 } },
    ]),
    Conversion.find({ companyId })
      .populate('affiliateUserId', 'name email')
      .sort({ occurredAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const commByStatus = Object.fromEntries(commissionAgg.map((x) => [x._id, x.totalMinor]));
  const totalCommissionMinor =
    (commByStatus.pending || 0) +
    (commByStatus.approved || 0) +
    (commByStatus.available || 0) +
    (commByStatus.processing || 0) +
    (commByStatus.paid || 0);

  const totalClicks = totalClicksAgg[0]?.clicks || 0;
  const denom = totalCustomers > 0 ? totalCustomers : totalClicks;
  const conversionRate = denom > 0 ? Number(((totalConversions / denom) * 100).toFixed(2)) : 0;

  return {
    company,
    stats: {
      totalAffiliates,
      activeAffiliates,
      pendingApplications,
      totalCustomers,
      totalClicks,
      totalConversions,
      conversionRate,
      totalCommissionMinor,
      pendingCommissionMinor: commByStatus.pending || 0,
      approvedCommissionMinor: (commByStatus.approved || 0) + (commByStatus.available || 0),
      paidCommissionMinor: commByStatus.paid || 0, },
    charts: {
      monthlyPerformance: monthlyPerformance.map((m) => ({
        month: m._id,
        conversions: m.conversions,
        revenueMinor: m.revenueMinor, })), },
    recentConversions, };
}

export async function directAddAffiliate({ companyId, input, actor, meta = {} }) {
  await connectDB();
  const company = await Company.findById(companyId).lean();
  if (!company) throw new NotFoundError('Company not found');

  const existingCode = await ReferralCode.findOne({
    companyId,
    code: input.promoCode.toUpperCase(), }).lean();
  if (existingCode) {
    throw new ConflictError(`Promo code ${input.promoCode.toUpperCase()} is already in use for this company`); }

  let user = await User.findOne({ email: input.email });
  let profile = null;
  let isNewAccount = false;
  let inviteToken = null;
  let inviteUrl = null;
  let inviteOtp = null;
  let inviteDelivery = null;

  if (user) {
    if (user.role !== ROLES.AFFILIATE) {
      throw new ConflictError('This email belongs to a non-affiliate platform account'); }
    profile = await AffiliateProfile.findOne({ userId: user._id });
    if (!profile) {
      profile = await AffiliateProfile.create({
        userId: user._id,
        affiliateType: input.affiliateType, }); }
    const existingPartnership = await Partnership.findOne({
      companyId,
      affiliateUserId: user._id, }).lean();
    if (existingPartnership) {
      throw new ConflictError('This affiliate already has a partnership with your company'); } } else {
    isNewAccount = true;
    user = await User.create({
      name: input.fullName,
      email: input.email,
      mobile: input.mobile || '',
      passwordHash: null,
      role: ROLES.AFFILIATE,
      status: USER_STATUS.PENDING_INVITE,
      emailVerifiedAt: null, });
    profile = await AffiliateProfile.create({
      userId: user._id,
      affiliateType: input.affiliateType, });
  }

  const needsClaim = isNewAccount;
  const awaitingVerification = user.status !== USER_STATUS.ACTIVE || !user.emailVerifiedAt;
  const partnershipStatus = needsClaim || awaitingVerification
    ? PARTNERSHIP_STATUS.PENDING_ACCEPTANCE
    : PARTNERSHIP_STATUS.ACTIVE;

  const partnership = await Partnership.create({
    companyId,
    affiliateUserId: user._id,
    affiliateProfileId: profile._id,
    status: partnershipStatus,
    source: 'direct_invite',
    notes: input.notes || '',
    commissionOverride: {
      commissionType: input.commissionType,
      commissionValue: input.commissionValue, },
    approvedBy: actor._id,
    approvedAt: new Date(),
    acceptedAt: needsClaim ? null : new Date(), });

  const referralCode = await ReferralCode.create({
    companyId,
    partnershipId: partnership._id,
    affiliateUserId: user._id,
    code: input.promoCode.toUpperCase(),
    type: 'promo',
    isActive: true,
    createdBy: actor._id, });

  if (needsClaim) {
    const invite = await issueAccountInvite({ user, type: 'affiliate_invite', metadata: { companyId: String(companyId), partnershipId: String(partnership._id) }, subject: `${company.name} invited you to partner on PartnerZee` });
    inviteToken = invite.token;
    inviteUrl = invite.inviteUrl;
    inviteOtp = invite.otp;
    inviteDelivery = invite.delivery; } else {
    await createNotification({
      userId: user._id,
      companyId,
      type: 'partnership_created',
      title: `New partnership with ${company.name}`,
      message: `You were added as a partner with code ${referralCode.code}.`,
      link: '/affiliate/companies', });
    if (!isNewAccount) await enqueueEmailJob({ to: user.email, subject: 'New PartnerZee partnership', text: `${company.name} added you to its partner program. Sign in to review your partnership and referral code.` }); }

  await recordAuditLog({
    actorUserId: actor._id,
    actorRole: actor.role,
    companyId,
    action: needsClaim ? 'affiliate.direct_invited' : 'affiliate.direct_linked',
    resourceType: 'Partnership',
    resourceId: partnership._id,
    details: { affiliateEmail: user.email, promoCode: referralCode.code },
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent, });

  return {
    caseType: needsClaim
      ? 'invited_new_affiliate'
      : isNewAccount
        ? 'created_pending_verification'
        : 'linked_existing_affiliate',
    partnership,
    referralCode,
    emailDelivery: inviteDelivery?.delivered ? 'sent' : inviteDelivery?.queued ? 'queued' : needsClaim ? 'unavailable' : null,
    ...(process.env.NODE_ENV === 'test' && inviteOtp ? { testInviteOtp: inviteOtp } : {}),
    affiliate: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      status: user.status, },
    ...(process.env.NODE_ENV !== 'production' && inviteToken
      ? { devInviteToken: inviteToken, devInviteUrl: inviteUrl }
      : {}), };
}

export async function listCompanyApplications(companyId, { page, limit, skip, status }) {
  await connectDB();
  const filter = { companyId };
  if (status) filter.status = status;

  const [items, total] = await Promise.all([
    AffiliateApplication.find(filter)
      .populate('affiliateUserId', 'name email status createdAt')
      .populate('affiliateProfileId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    AffiliateApplication.countDocuments(filter),
  ]);

  return { items, pagination: buildPaginationMeta({ total, page, limit }) };
}

export async function reviewApplication({ companyId, applicationId, input, actor, meta = {} }) {
  await connectDB();
  const application = await AffiliateApplication.findOne({ _id: applicationId, companyId });
  if (!application) throw new NotFoundError('Application not found');

  if (application.status !== APPLICATION_STATUS.PENDING) {
    throw new ValidationError('This application has already been reviewed'); }

  if (input.action === 'reject') {
    application.status = APPLICATION_STATUS.REJECTED;
    application.reviewedBy = actor._id;
    application.reviewedAt = new Date();
    application.rejectionReason = input.rejectionReason || '';
    await application.save();

    await createNotification({
      userId: application.affiliateUserId,
      companyId,
      type: 'application_rejected',
      title: 'Partnership application update',
      message: input.rejectionReason || 'Your application was not approved at this time.',
      link: '/affiliate/applications', });

    const applicant = await User.findById(application.affiliateUserId).select('email').lean();
    if (applicant?.email) await enqueueEmailJob({ to: applicant.email, subject: 'Your PartnerZee application update', text: 'Your partnership application was not approved. Sign in to view your application details.' });

    await recordAuditLog({
      actorUserId: actor._id,
      actorRole: actor.role,
      companyId,
      action: 'application.rejected',
      resourceType: 'AffiliateApplication',
      resourceId: application._id,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent, });

    return { application }; }

  // Approve flow: commission configuration & promo code assignment required before eligible for promotion
  const verifiedApplicant = await User.findById(application.affiliateUserId).select('status emailVerifiedAt').lean();
  if (!verifiedApplicant || verifiedApplicant.status !== USER_STATUS.ACTIVE || !verifiedApplicant.emailVerifiedAt) throw new ValidationError('Partner must verify their email before approval');
  const hasFullSetup = Boolean(input.commissionType && input.commissionValue && input.promoCode);
  if (input.promoCode) {
    const existingCode = await ReferralCode.findOne({
      companyId,
      code: input.promoCode.toUpperCase(), }).lean();
    if (existingCode) {
      throw new ConflictError(`Promo code ${input.promoCode.toUpperCase()} is already taken`); } }

  application.status = APPLICATION_STATUS.APPROVED;
  application.reviewedBy = actor._id;
  application.reviewedAt = new Date();
  await application.save();

  let partnership = await Partnership.findOne({
    companyId,
    affiliateUserId: application.affiliateUserId, });

  if (!partnership) {
    partnership = await Partnership.create({
      companyId,
      affiliateUserId: application.affiliateUserId,
      affiliateProfileId: application.affiliateProfileId,
      status: hasFullSetup ? PARTNERSHIP_STATUS.ACTIVE : PARTNERSHIP_STATUS.PENDING_SETUP,
      source: 'application',
      commissionOverride: hasFullSetup
        ? {
            commissionType: input.commissionType,
            commissionValue: input.commissionValue, }
        : {},
      approvedBy: actor._id,
      approvedAt: new Date(),
      acceptedAt: new Date(), }); } else if (hasFullSetup) {
    partnership.status = PARTNERSHIP_STATUS.ACTIVE;
    partnership.commissionOverride = {
      commissionType: input.commissionType,
      commissionValue: input.commissionValue, };
    await partnership.save(); }

  let referralCode = null;
  if (hasFullSetup) {
    referralCode = await ReferralCode.create({
      companyId,
      partnershipId: partnership._id,
      affiliateUserId: application.affiliateUserId,
      code: input.promoCode.toUpperCase(),
      type: 'promo',
      isActive: true,
      createdBy: actor._id, }); }

  await createNotification({
    userId: application.affiliateUserId,
    companyId,
    type: 'application_approved',
    title: 'Partnership application approved',
    message: hasFullSetup
      ? `Your application was approved! Your promo code is ${referralCode.code}.`
      : 'Your application was approved. Commission and promo code setup is pending.',
    link: '/affiliate/companies', });

  const applicant = await User.findById(application.affiliateUserId).select('email').lean();
  if (applicant?.email) await enqueueEmailJob({ to: applicant.email, subject: 'Your PartnerZee application was approved', text: hasFullSetup ? 'Your partnership application was approved. Sign in to view your referral link and promo code.' : 'Your partnership application was approved. Your company still needs to complete commission and promo code setup.' });

  await recordAuditLog({
    actorUserId: actor._id,
    actorRole: actor.role,
    companyId,
    action: 'application.approved',
    resourceType: 'AffiliateApplication',
    resourceId: application._id,
    details: { hasFullSetup, promoCode: referralCode?.code || null },
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent, });

  return { application, partnership, referralCode };
}

export async function setupPartnershipConfig({ companyId, partnershipId, input, actor }) {
  await connectDB();
  const partnership = await Partnership.findOne({ _id: partnershipId, companyId });
  if (!partnership) throw new NotFoundError('Partnership not found');

  const existingCode = await ReferralCode.findOne({
    companyId,
    code: input.promoCode.toUpperCase(), }).lean();
  if (existingCode && String(existingCode.partnershipId) !== String(partnership._id)) {
    throw new ConflictError(`Promo code ${input.promoCode.toUpperCase()} is already in use`); }

  partnership.commissionOverride = {
    commissionType: input.commissionType,
    commissionValue: input.commissionValue,
    renewalCommissionType: input.renewalCommissionType || null,
    renewalCommissionValue: input.renewalCommissionValue ?? null, };
  if (partnership.status === PARTNERSHIP_STATUS.PENDING_SETUP) {
    const affiliate = await User.findById(partnership.affiliateUserId).select('status emailVerifiedAt').lean();
    if (!affiliate || affiliate.status !== USER_STATUS.ACTIVE || !affiliate.emailVerifiedAt) throw new ValidationError('Partner must verify their email before activation');
    partnership.status = PARTNERSHIP_STATUS.ACTIVE; }
  await partnership.save();

  let referralCode = existingCode;
  if (!referralCode) {
    referralCode = await ReferralCode.create({
      companyId,
      partnershipId: partnership._id,
      affiliateUserId: partnership.affiliateUserId,
      code: input.promoCode.toUpperCase(),
      type: 'promo',
      expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
      isActive: true,
      createdBy: actor._id, }); }

  return { partnership, referralCode };
}

export async function reissueAffiliateInvite({ companyId, partnershipId }) {
  await connectDB();
  const partnership = await Partnership.findOne({ _id: partnershipId, companyId }).lean();
  if (!partnership) throw new NotFoundError('Partnership not found');
  if (partnership.status !== PARTNERSHIP_STATUS.PENDING_ACCEPTANCE) {
    throw new ValidationError('This partnership is not pending acceptance'); }

  const user = await User.findById(partnership.affiliateUserId).lean();
  if (!user) throw new NotFoundError('Affiliate user not found');

  if (user.status === USER_STATUS.ACTIVE) {
    return {
      claimRequired: false,
      email: user.email,
      message: 'Affiliate already has an account and can accept from Affiliate -> My Companies.', }; }
  if (user.status !== USER_STATUS.PENDING_INVITE) throw new ValidationError('This account is not awaiting an invitation. Ask the partner to request a verification code or contact support.');

  await AuthToken.updateMany(
    {
      userId: user._id,
      type: 'affiliate_invite',
      usedAt: null,
      'metadata.partnershipId': String(partnership._id), },
    { $set: { usedAt: new Date() } }
  );

  const invite = await issueAccountInvite({ user, type: 'affiliate_invite', metadata: { companyId: String(companyId), partnershipId: String(partnership._id) }, subject: 'Your PartnerZee partner invitation' });
  return { claimRequired: true, email: user.email, emailDelivery: invite.delivery.delivered ? 'sent' : invite.delivery.queued ? 'queued' : 'unavailable', ...(process.env.NODE_ENV === 'test' ? { testInviteToken: invite.token, testInviteOtp: invite.otp } : {}) };
}

export async function activateDirectAffiliate() {
  throw new ValidationError('Send the partner an email invitation so they can set their own password and verify their OTP.');
}

export async function listCompanyPartnerships(companyId, { page, limit, skip, search, status }) {
  await connectDB();
  const filter = { companyId };
  if (status) filter.status = status;

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    const matchingUsers = await User.find({ $or: [{ name: regex }, { email: regex }] }).select('_id').lean();
    filter.affiliateUserId = { $in: matchingUsers.map((u) => u._id) }; }

  const [partnerships, total] = await Promise.all([
    Partnership.find(filter)
      .populate('affiliateUserId', 'name email mobile status')
      .populate('affiliateProfileId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Partnership.countDocuments(filter),
  ]);

  const pIds = partnerships.map((p) => p._id);
  const [codes, customerCounts, conversionAgg] = await Promise.all([
    ReferralCode.find({ partnershipId: { $in: pIds } }).lean(),
    Customer.aggregate([
      { $match: { partnershipId: { $in: pIds } } },
      { $group: { _id: '$partnershipId', count: { $sum: 1 } } },
    ]),
    Conversion.aggregate([
      { $match: { partnershipId: { $in: pIds }, paymentStatus: 'paid' } },
      { $group: { _id: '$partnershipId', count: { $sum: 1 }, revenueMinor: { $sum: '$amountMinor' } } },
    ]),
  ]);

  const codeMap = new Map();
  codes.forEach((c) => {
    const k = String(c.partnershipId);
    if (!codeMap.has(k)) codeMap.set(k, []);
    codeMap.get(k).push(c); });
  const custMap = Object.fromEntries(customerCounts.map((x) => [String(x._id), x.count]));
  const convMap = Object.fromEntries(conversionAgg.map((x) => [String(x._id), x]));

  const items = partnerships.map((p) => ({
    ...p,
    codes: codeMap.get(String(p._id)) || [],
    customersCount: custMap[String(p._id)] || 0,
    conversionsCount: convMap[String(p._id)]?.count || 0,
    revenueMinor: convMap[String(p._id)]?.revenueMinor || 0, }));

  return { items, pagination: buildPaginationMeta({ total, page, limit }) };
}

export async function listCompanyCustomers(companyId, { page, limit, skip, search }) {
  await connectDB();
  const filter = { companyId };
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ externalCustomerId: regex }, { email: regex }, { referralCode: regex }]; }
  const [items, total, company] = await Promise.all([
    Customer.find(filter)
      .populate('affiliateUserId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Customer.countDocuments(filter),
    Company.findById(companyId).select('settings.defaultCurrency').lean(),
  ]);
  const customerIds = items.map((item) => item._id);
  const purchases = customerIds.length
    ? await Conversion.aggregate([
        {
          $match: {
            companyId,
            customerId: { $in: customerIds },
            eventType: { $in: ['purchase', 'renewal'] },
            paymentStatus: 'paid',
          },
        },
        { $sort: { occurredAt: -1, _id: -1 } },
        { $group: { _id: '$customerId', purchase: { $first: '$$ROOT' } } },
        { $replaceRoot: { newRoot: '$purchase' } },
        {
          $project: {
            customerId: 1,
            plan: 1,
            occurredAt: 1,
            amountMinor: 1,
            originalPriceMinor: 1,
            discountMinor: 1,
            currency: 1,
          },
        },
      ])
    : [];
  const latestMap = new Map(purchases.map((p) => [String(p.customerId), p]));
  const defaultCurrency = company?.settings?.defaultCurrency || 'INR';

  return {
    items: items.map((item) => ({
      ...item,
      currentPlan: item.identitySource === 'server_asserted' ? item.currentPlan : null,
      defaultCurrency,
      latestPurchase: latestMap.get(String(item._id)) || null,
    })),
    pagination: buildPaginationMeta({ total, page, limit }),
  };
}

export async function listCompanyConversions(companyId, { page, limit, skip, search, status }) {
  await connectDB();
  const filter = { companyId };
  if (status) filter.eventType = status;
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ eventId: regex }, { externalCustomerId: regex }, { referralCode: regex }]; }
  const [items, total] = await Promise.all([
    Conversion.find(filter)
      .populate('affiliateUserId', 'name email')
      .sort({ occurredAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Conversion.countDocuments(filter),
  ]);
  return { items, pagination: buildPaginationMeta({ total, page, limit }) };
}

export async function listCompanyCommissions(companyId, { page, limit, skip, status }) {
  await connectDB();
  const filter = { companyId };
  if (status) filter.status = status;
  const [items, total, rules, programs] = await Promise.all([
    CommissionLedger.find(filter)
      .populate('affiliateUserId', 'name email')
      .populate('conversionId', 'eventId eventType amountMinor originalPriceMinor discountMinor currency plan paymentStatus processingStatus')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    CommissionLedger.countDocuments(filter),
    CommissionRule.find({ companyId }).sort({ priority: -1 }).lean(),
    CompanyProgram.find({ companyId }).lean(),
  ]);
  return {
    items,
    rules,
    programs,
    pagination: buildPaginationMeta({ total, page, limit }), };
}

export async function createCompanyCommissionRule(companyId, input, actor) {
  await connectDB();
  const rule = await CommissionRule.create({
    companyId,
    name: input.name,
    partnershipId: input.partnershipId || null,
    programId: input.programId || null,
    planId: input.planId || null,
    eventType: input.eventType,
    commissionType: input.commissionType,
    commissionValue: input.commissionValue,
    priority: input.priority,
    createdBy: actor._id, });
  return rule;
}

export async function listCompanyCoupons(companyId, { page, limit, skip }) {
  await connectDB();
  const [items, total] = await Promise.all([
    Coupon.find({ companyId })
      .populate('assignedAffiliateUserId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Coupon.countDocuments({ companyId }),
  ]);
  return { items, pagination: buildPaginationMeta({ total, page, limit }) };
}

export async function createCompanyCoupon(companyId, input, actor) {
  await connectDB();
  const coupon = await Coupon.create({
    companyId,
    code: input.code.toUpperCase(),
    description: input.description || '',
    discountType: input.discountType,
    discountValue: input.discountValue,
    expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
    usageLimit: input.usageLimit || null,
    planRestrictions: input.planRestrictions || [],
    assignedAffiliateUserId: input.assignedAffiliateUserId || null,
    createdBy: actor._id, });
  return coupon;
}

export async function listCompanyApiKeys(companyId) {
  await connectDB();
  const docs = await ApiKey.find({ companyId })
    .select('+secretKeyEncrypted')
    .sort({ createdAt: -1 })
    .lean();
  return docs.map(formatApiKeyForAuthorizedOwner);
}

export async function createCompanyApiKey(companyId, name, actor) {
  return provisionApiKeyForCompany({ companyId, userId: actor._id, name: name || 'API Key' });
}

export async function revokeCompanyApiKey(companyId, keyId) {
  await connectDB();
  const key = await ApiKey.findOne({ _id: keyId, companyId });
  if (!key) throw new NotFoundError('API Key not found');
  key.isActive = false;
  key.revokedAt = new Date();
  await key.save();
  return key;
}

export async function listCompanyIntegrationLogs(companyId, { page, limit, skip }) {
  await connectDB();
  const [items, total] = await Promise.all([
    IntegrationLog.find({ companyId }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    IntegrationLog.countDocuments({ companyId }),
  ]);
  return { items, pagination: buildPaginationMeta({ total, page, limit }) };
}

export async function updateCompanySettings(companyId, input, actor) {
  await connectDB();
  const company = await Company.findById(companyId);
  if (!company) throw new NotFoundError('Company not found');

  if (input.name) company.name = input.name;
  if (input.website) company.website = input.website;
  if (input.description !== undefined) company.description = input.description;
  if (input.logoUrl !== undefined) company.logoUrl = input.logoUrl;
  if (input.publicProfile !== undefined) company.publicProfile = input.publicProfile;
  if (input.category) company.category = input.category;
  if (input.settings) {
    company.settings = { ...company.settings.toObject(), ...input.settings }; }
  await company.save();

  await recordAuditLog({
    actorUserId: actor._id,
    actorRole: actor.role,
    companyId,
    action: 'company.settings_updated',
    resourceType: 'Company',
    resourceId: companyId, });

  return company;
}

export async function getCompanyAnalytics(companyId) {
  await connectDB();
  const company = await Company.findById(companyId).lean();
  if (!company) throw new NotFoundError('Company not found');

  const [topAffiliates, byEventType, dailyTrend] = await Promise.all([
    Conversion.aggregate([
      { $match: { companyId: company._id, paymentStatus: 'paid' } },
      {
        $group: {
          _id: '$affiliateUserId',
          conversions: { $sum: 1 },
          revenueMinor: { $sum: '$amountMinor' }, }, },
      { $sort: { revenueMinor: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'affiliate', }, },
      { $unwind: { path: '$affiliate', preserveNullAndEmptyArrays: true } },
    ]),
    Conversion.aggregate([
      { $match: { companyId: company._id } },
      {
        $group: {
          _id: '$eventType',
          count: { $sum: 1 },
          amountMinor: { $sum: '$amountMinor' }, }, },
    ]),
    Conversion.aggregate([
      {
        $match: {
          companyId: company._id,
          paymentStatus: 'paid',
          occurredAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }, }, },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$occurredAt' } },
          conversions: { $sum: 1 },
          revenueMinor: { $sum: '$amountMinor' }, }, },
      { $sort: { _id: 1 } },
    ]),
  ]);

  return {
    topAffiliates: topAffiliates.map((t) => ({
      affiliateId: String(t._id),
      name: t.affiliate?.name || 'Unknown',
      email: t.affiliate?.email || '',
      conversions: t.conversions,
      revenueMinor: t.revenueMinor, })),
    byEventType,
    dailyTrend: dailyTrend.map((d) => ({
      date: d._id,
      conversions: d.conversions,
      revenueMinor: d.revenueMinor, })), };
}

export async function listCompanyPayouts(companyId, { page, limit, skip, status }) {
  await connectDB();
  const filter = { companyId };
  if (status) filter.status = status;
  const [items, total] = await Promise.all([
    PayoutRequest.find(filter)
      .populate('affiliateUserId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    PayoutRequest.countDocuments(filter),
  ]);
  return { items, pagination: buildPaginationMeta({ total, page, limit }) };
}
