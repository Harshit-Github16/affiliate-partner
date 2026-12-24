import {
  COMMISSION_STATUS,
  COMMISSION_TYPE,
  CONVERSION_EVENT_TYPES,
} from '@/lib/constants';
import { withTransaction } from '@/lib/mongodb';
import { calculatePercentageMinor } from '@/utils/money';
import { ConflictError, NotFoundError, ValidationError } from '@/lib/errors';
import AuditLog from '@/models/AuditLog';
import {
  CommissionLedger,
  CommissionRule,
  Company,
  CompanyProgram,
  Conversion,
  Partnership,
} from '@/models';
import { createNotification } from './notification.service';

export async function resolveCommissionRule({ companyId, partnershipId, planId, eventType }) {
  const partnership = await Partnership.findById(partnershipId).lean();
  if (!partnership) {
    throw new Error('Partnership not found for commission resolution'); }

  // 1. Check explicit CommissionRule (highest priority: partnership+plan > partnership > company+plan > company)
  const rules = await CommissionRule.find({
    companyId,
    isActive: true,
    $or: [{ partnershipId: partnership._id }, { partnershipId: null }],
    eventType: { $in: [eventType, 'all'] }, })
    .sort({ priority: -1, createdAt: -1 })
    .lean();

  const scored = rules
    .filter((r) => !r.planId || r.planId === planId)
    .sort((a, b) => {
      const score = (r) =>
        (r.partnershipId ? 100 : 0) + (r.planId && r.planId === planId ? 50 : 0) + (r.eventType === eventType ? 20 : 0) + r.priority;
      return score(b) - score(a); });

  if (scored.length > 0) {
    const r = scored[0];
    return {
      source: 'commission_rule',
      ruleId: String(r._id),
      commissionType: r.commissionType,
      commissionValue: r.commissionValue,
      planId: r.planId || null,
      eventType, }; }

  // 2. Check partnership override
  const override = partnership.commissionOverride;
  if (eventType === CONVERSION_EVENT_TYPES.RENEWAL && override?.renewalCommissionType && override?.renewalCommissionValue != null) {
    return {
      source: 'partnership_renewal_override',
      commissionType: override.renewalCommissionType,
      commissionValue: override.renewalCommissionValue,
      eventType, }; }
  if (override?.commissionType && override?.commissionValue != null) {
    return {
      source: 'partnership_override',
      commissionType: override.commissionType,
      commissionValue: override.commissionValue,
      eventType, }; }

  // 3. Check partnership's program or company default program
  let program = null;
  if (partnership.programId) {
    program = await CompanyProgram.findById(partnership.programId).lean(); }
  if (!program) {
    program = await CompanyProgram.findOne({ companyId, isDefault: true, isActive: true }).lean(); }
  if (!program) {
    program = await CompanyProgram.findOne({ companyId, isActive: true }).lean(); }

  if (program) {
    if (
      eventType === CONVERSION_EVENT_TYPES.RENEWAL &&
      program.renewalCommissionType &&
      program.renewalCommissionValue != null
    ) {
      return {
        source: 'company_program_renewal',
        programId: String(program._id),
        commissionType: program.renewalCommissionType,
        commissionValue: program.renewalCommissionValue,
        eventType, }; }
    return {
      source: 'company_program',
      programId: String(program._id),
      commissionType: program.commissionType,
      commissionValue: program.commissionValue,
      eventType, }; }

  // Fallback safe default (0 commission if no rule/program configured)
  return {
    source: 'none',
    commissionType: COMMISSION_TYPE.PERCENTAGE,
    commissionValue: 0,
    eventType, };
}

export function computeCommissionMinor({ amountMinor, taxAmountMinor, commissionType, commissionValue }) {
  if (commissionValue <= 0) return 0;
  if (commissionType === COMMISSION_TYPE.FIXED) return Math.round(commissionValue);
  if (commissionType === COMMISSION_TYPE.PERCENTAGE) {
    if (amountMinor <= 0) return 0;
    if (!Number.isSafeInteger(taxAmountMinor) || taxAmountMinor < 0 || taxAmountMinor > amountMinor) throw new ValidationError('Valid taxAmountMinor is required for percentage commission');
    return calculatePercentageMinor(amountMinor - taxAmountMinor, commissionValue); }
  throw new Error('Unsupported commission type');
}

export async function processConversionCommission({ conversion, company, session: existingSession = null, ruleSnapshot: suppliedRule = null }) {
  const holdDays = Number(company?.settings?.commissionHoldDays || 0);
  const availableAt = new Date(Date.now() + holdDays * 24 * 60 * 60 * 1000);
  const initialStatus = holdDays === 0 ? COMMISSION_STATUS.AVAILABLE : COMMISSION_STATUS.PENDING;

  if (
    conversion.eventType === CONVERSION_EVENT_TYPES.PURCHASE ||
    conversion.eventType === CONVERSION_EVENT_TYPES.RENEWAL
  ) {
    if (conversion.paymentStatus !== 'paid') {
      return null; }

    if (
      conversion.eventType === CONVERSION_EVENT_TYPES.RENEWAL &&
      company?.settings?.allowRenewalCommissions === false
    ) {
      return null; }

    const ruleSnapshot = suppliedRule || await resolveCommissionRule({
      companyId: conversion.companyId,
      partnershipId: conversion.partnershipId,
      planId: conversion.plan?.id || null,
      eventType: conversion.eventType, });

    const commissionMinor = computeCommissionMinor({
      amountMinor: conversion.amountMinor,
      taxAmountMinor: conversion.taxAmountMinor,
      commissionType: ruleSnapshot.commissionType,
      commissionValue: ruleSnapshot.commissionValue, });

    ruleSnapshot.taxAmountMinor = conversion.taxAmountMinor ?? null;
    ruleSnapshot.commissionBaseMinor = ruleSnapshot.commissionType === COMMISSION_TYPE.PERCENTAGE ? Math.max(0, conversion.amountMinor - (conversion.taxAmountMinor ?? 0)) : null;
    // A signed company event alone does not verify a zero-payable order.
    // Record the reward as locked for reconciliation, without auto-maturity.
    const needsOrderVerification = conversion.amountMinor === 0 && ruleSnapshot.commissionType === COMMISSION_TYPE.FIXED;
    ruleSnapshot.requiresOrderVerification = needsOrderVerification;

    const createCredit = async (session) => {
      await Conversion.updateOne(
        { _id: conversion._id },
        { $set: { commissionRuleSnapshot: ruleSnapshot } },
        session ? { session } : {}
      );

      if (commissionMinor <= 0) {
        return null; }

      const idempotencyKey = `conv:${conversion._id}:credit`;
      const existing = await CommissionLedger.findOne({ idempotencyKey }).session(session || null);
      if (existing) return existing;

      const [entry] = await CommissionLedger.create(
        [
          {
            companyId: conversion.companyId,
            affiliateUserId: conversion.affiliateUserId,
            partnershipId: conversion.partnershipId,
            conversionId: conversion._id,
            entryType:
              conversion.eventType === CONVERSION_EVENT_TYPES.RENEWAL
                ? 'renewal_credit'
                : 'commission_credit',
            direction: 'credit',
            amountMinor: commissionMinor,
            tdsMinor: 0,
            netAmountMinor: commissionMinor,
            currency: conversion.currency,
            status: needsOrderVerification ? COMMISSION_STATUS.PENDING : initialStatus,
            availableAt: needsOrderVerification ? null : availableAt,
            ruleSnapshot,
            idempotencyKey,
            notes: needsOrderVerification ? 'Zero-payable order: reward locked pending independent order verification' : `${conversion.eventType} commission for event ${conversion.eventId}`, },
        ],
        session ? { session } : {}
      );

      if (!existingSession) await createNotification({
        userId: conversion.affiliateUserId,
        companyId: conversion.companyId,
        type: 'commission_earned',
        title: 'New commission earned',
        message: `You earned a ${conversion.eventType} commission via code ${conversion.referralCode}.`,
        link: '/affiliate/earnings', });

      return entry; };
    return existingSession ? createCredit(existingSession) : withTransaction(createCredit); }

  // Handle refund / partial refund / cancellation reversals
  if (
    conversion.eventType === CONVERSION_EVENT_TYPES.REFUND ||
    conversion.eventType === CONVERSION_EVENT_TYPES.CANCELLATION ||
    conversion.paymentStatus === 'refunded' ||
    conversion.paymentStatus === 'partially_refunded'
  ) {
    return processRefundReversal({ conversion, session: existingSession }); }

  return null;
}

export async function processRefundReversal({ conversion, session: existingSession = null }) {
  // The existing residual-credit calculation is not safe for repeated partial
  // refunds. Keep the event for reconciliation instead of posting a wrong debit.
  if (conversion.paymentStatus === 'partially_refunded') {
    throw new Error('Partial refunds require manual reconciliation');
  }
  const reverseCredit = async (session) => {
    // Reversals must only affect the specific paid order resolved at ingestion.
    if (!conversion.originalConversionId) {
      throw new Error('Refund is missing its original paid conversion reference'); }
    const previousRefund = await Conversion.exists({
      companyId: conversion.companyId,
      originalConversionId: conversion.originalConversionId,
      _id: { $ne: conversion._id },
      paymentStatus: { $in: ['refunded', 'partially_refunded'] },
    }).session(session);
    if (previousRefund) throw new Error('Multiple refunds require manual reconciliation');
    const credits = await CommissionLedger.find({
      companyId: conversion.companyId,
      conversionId: conversion.originalConversionId,
      affiliateUserId: conversion.affiliateUserId,
      partnershipId: conversion.partnershipId,
      entryType: { $in: ['commission_credit', 'renewal_credit'] },
      status: { $ne: COMMISSION_STATUS.REVERSED }, })
      .sort({ createdAt: -1 })
      .session(session || null);

    if (credits.length === 0) {
      return null; }

    const originalCredit = credits[0];
    if (originalCredit.payoutRequestId || originalCredit.status === COMMISSION_STATUS.PAID || originalCredit.parentLedgerId) {
      throw new Error('Refund requires manual reconciliation of previous refunds or payouts');
    }
    const originalConversion = await Conversion.findById(originalCredit.conversionId).session(
      session || null
    );

    const existingReversals = await CommissionLedger.find({
      parentLedgerId: originalCredit._id,
      entryType: { $in: ['refund_reversal', 'partial_refund_reversal'] }, }).session(session || null);

    const alreadyReversedMinor = existingReversals.reduce((acc, r) => acc + r.amountMinor, 0);
    const remainingReversibleMinor = Math.max(0, originalCredit.amountMinor - alreadyReversedMinor);

    if (remainingReversibleMinor <= 0) {
      return null; }

    const refundAmountMinor =
      conversion.refundedAmountMinor > 0
        ? conversion.refundedAmountMinor
        : conversion.amountMinor;

    const origOrderAmount = originalConversion?.amountMinor || refundAmountMinor;
    if (!originalConversion || origOrderAmount <= 0 || refundAmountMinor !== origOrderAmount) {
      throw new Error('Refund amount requires manual reconciliation');
    }
    let reversalMinor = remainingReversibleMinor;
    let isPartial = false;

    if (
      conversion.paymentStatus === 'partially_refunded' ||
      (origOrderAmount > 0 && refundAmountMinor > 0 && refundAmountMinor < origOrderAmount)
    ) {
      isPartial = true;
      const proportional = Number(
        (BigInt(originalCredit.amountMinor) * BigInt(refundAmountMinor) + BigInt(Math.floor(origOrderAmount / 2))) /
          BigInt(origOrderAmount)
      );
      reversalMinor = Math.min(remainingReversibleMinor, Math.max(0, proportional)); }

    if (reversalMinor <= 0) {
      return null; }

    const idempotencyKey = `conv:${conversion._id}:reversal`;
    const existing = await CommissionLedger.findOne({ idempotencyKey }).session(session || null);
    if (existing) return existing;

    const [reversalEntry] = await CommissionLedger.create(
      [
        {
          companyId: conversion.companyId,
          affiliateUserId: conversion.affiliateUserId,
          partnershipId: conversion.partnershipId,
          conversionId: conversion._id,
          parentLedgerId: originalCredit._id,
          entryType: isPartial ? 'partial_refund_reversal' : 'refund_reversal',
          direction: 'debit',
          amountMinor: reversalMinor,
          tdsMinor: 0,
          netAmountMinor: reversalMinor,
          currency: originalCredit.currency,
          status: COMMISSION_STATUS.REVERSED,
          idempotencyKey,
          notes: `${isPartial ? 'Partial refund' : 'Full refund'} reversal for event ${conversion.eventId}`, },
      ],
      session ? { session } : {}
    );

    const remainingNetMinor = originalCredit.amountMinor - alreadyReversedMinor - reversalMinor;
    if (remainingNetMinor <= 0) {
      originalCredit.status = COMMISSION_STATUS.REVERSED;
      await originalCredit.save(session ? { session } : {}); } else if (!originalCredit.payoutRequestId && originalCredit.status !== COMMISSION_STATUS.PAID) {
      const prevStatus = originalCredit.status;
      originalCredit.status = COMMISSION_STATUS.REVERSED;
      await originalCredit.save(session ? { session } : {});
      await CommissionLedger.create(
        [
          {
            companyId: originalCredit.companyId,
            affiliateUserId: originalCredit.affiliateUserId,
            partnershipId: originalCredit.partnershipId,
            conversionId: originalCredit.conversionId,
            parentLedgerId: originalCredit._id,
            entryType: originalCredit.entryType,
            direction: 'credit',
            amountMinor: remainingNetMinor,
            tdsMinor: 0,
            netAmountMinor: remainingNetMinor,
            currency: originalCredit.currency,
            status: prevStatus,
            availableAt: originalCredit.availableAt,
            ruleSnapshot: originalCredit.ruleSnapshot,
            idempotencyKey: `conv:${conversion._id}:net_credit`,
            notes: `Net remaining commission after partial refund (${conversion.eventId})`, },
        ],
        session ? { session } : {}
      ); }

    if (!existingSession) await createNotification({
      userId: conversion.affiliateUserId,
      companyId: conversion.companyId,
      type: 'commission_reversed',
      title: 'Commission reversed due to refund',
      message: `A ${isPartial ? 'partial ' : ''}refund was recorded for event ${conversion.eventId}.`,
      link: '/affiliate/earnings', });

    return reversalEntry; };
  return existingSession ? reverseCredit(existingSession) : withTransaction(reverseCredit);
}

export async function approveCompanyCommission({ companyId, ledgerId, actor, evidence, meta }) {
  const reference = typeof evidence === 'string' ? evidence.trim() : '';
  if (reference.length < 5 || reference.length > 500) throw new ValidationError('Provide an order verification reference or review note (5–500 characters)');
  return withTransaction(async (session) => {
    const entry = await CommissionLedger.findOne({ _id: ledgerId, companyId }).session(session);
    if (!entry) throw new NotFoundError('Commission not found');
    if (entry.status !== COMMISSION_STATUS.PENDING || entry.direction !== 'credit' || !['commission_credit', 'renewal_credit'].includes(entry.entryType) || entry.payoutRequestId) {
      throw new ConflictError('Only pending commission credits can be approved');
    }
    const order = await Conversion.findOne({ _id: entry.conversionId, companyId, paymentStatus: 'paid', processingStatus: 'processed', eventType: { $in: ['purchase', 'renewal'] } }).session(session);
    if (!order) throw new ConflictError('A successfully processed purchase or renewal is required');
    const refund = await Conversion.exists({ companyId, originalConversionId: order._id, eventType: { $in: ['refund', 'cancellation'] } }).session(session);
    if (refund) throw new ConflictError('This order has a refund or cancellation requiring reconciliation');
    entry.status = COMMISSION_STATUS.AVAILABLE;
    entry.availableAt = new Date();
    entry.set('ruleSnapshot', { ...(entry.ruleSnapshot || {}), requiresOrderVerification: false, manualReview: { actorUserId: String(actor._id), reviewedAt: new Date(), evidence: reference, verificationType: 'company_admin_attestation' } });
    await entry.save({ session });
    await AuditLog.create([{ actorUserId: actor._id, actorRole: actor.role, companyId, action: 'commission.approved', resourceType: 'CommissionLedger', resourceId: String(entry._id), details: { conversionId: String(order._id), evidence: reference, verificationType: 'company_admin_attestation' }, ipAddress: meta.ipAddress, userAgent: meta.userAgent }], { session });
    return entry;
  });
}

export async function maturePendingCommissions() {
  const now = new Date();
  const res = await CommissionLedger.updateMany(
    {
      status: COMMISSION_STATUS.PENDING,
      availableAt: { $type: 'date', $lte: now }, },
    { $set: { status: COMMISSION_STATUS.AVAILABLE } }
  );
  return { maturedCount: res.modifiedCount || 0 };
}

export async function getAffiliateCompanyBalance(affiliateUserId, companyId) {
  const entries = await CommissionLedger.find({
    affiliateUserId,
    companyId, }).lean();

  let pendingMinor = 0;
  let approvedMinor = 0;
  let availableMinor = 0;
  let processingMinor = 0;
  let paidMinor = 0;
  let reversedMinor = 0;

  for (const e of entries) {
    if (e.entryType === 'refund_reversal' || e.entryType === 'partial_refund_reversal') {
      reversedMinor += e.amountMinor;
      continue; }
    if (e.direction === 'debit') continue;

    switch (e.status) {
      case COMMISSION_STATUS.PENDING:
        pendingMinor += e.amountMinor;
        break;
      case COMMISSION_STATUS.APPROVED:
        approvedMinor += e.amountMinor;
        break;
      case COMMISSION_STATUS.AVAILABLE:
        if (!e.payoutRequestId) {
          availableMinor += e.amountMinor; }
        break;
      case COMMISSION_STATUS.PROCESSING:
        processingMinor += e.amountMinor;
        break;
      case COMMISSION_STATUS.PAID:
        paidMinor += e.amountMinor;
        break;
      default:
        break; } }

  return {
    pendingMinor,
    approvedMinor,
    availableMinor,
    processingMinor,
    paidMinor,
    reversedMinor,
    totalEarnedMinor: pendingMinor + approvedMinor + availableMinor + processingMinor + paidMinor, };
}
