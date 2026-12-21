import {
  COMMISSION_STATUS,
  COMMISSION_TYPE,
  CONVERSION_EVENT_TYPES,
} from '@/lib/constants';
import { withTransaction } from '@/lib/mongodb';
import { calculatePercentageMinor } from '@/utils/money';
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

export function computeCommissionMinor({ amountMinor, commissionType, commissionValue }) {
  if (amountMinor <= 0 || commissionValue <= 0) return 0;
  if (commissionType === COMMISSION_TYPE.PERCENTAGE) {
    return calculatePercentageMinor(amountMinor, commissionValue); }
  if (commissionType === COMMISSION_TYPE.FIXED) return Math.round(commissionValue);
  throw new Error('Unsupported commission type');
}

export async function processConversionCommission({ conversion, company }) {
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

    const ruleSnapshot = await resolveCommissionRule({
      companyId: conversion.companyId,
      partnershipId: conversion.partnershipId,
      planId: conversion.plan?.id || null,
      eventType: conversion.eventType, });

    const commissionMinor = computeCommissionMinor({
      amountMinor: conversion.amountMinor,
      commissionType: ruleSnapshot.commissionType,
      commissionValue: ruleSnapshot.commissionValue, });

    return withTransaction(async (session) => {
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
            status: initialStatus,
            availableAt,
            ruleSnapshot,
            idempotencyKey,
            notes: `${conversion.eventType} commission for event ${conversion.eventId}`, },
        ],
        session ? { session } : {}
      );

      await createNotification({
        userId: conversion.affiliateUserId,
        companyId: conversion.companyId,
        type: 'commission_earned',
        title: 'New commission earned',
        message: `You earned a ${conversion.eventType} commission via code ${conversion.referralCode}.`,
        link: '/affiliate/earnings', });

      return entry; }); }

  // Handle refund / partial refund / cancellation reversals
  if (
    conversion.eventType === CONVERSION_EVENT_TYPES.REFUND ||
    conversion.eventType === CONVERSION_EVENT_TYPES.CANCELLATION ||
    conversion.paymentStatus === 'refunded' ||
    conversion.paymentStatus === 'partially_refunded'
  ) {
    return processRefundReversal({ conversion }); }

  return null;
}

export async function processRefundReversal({ conversion }) {
  return withTransaction(async (session) => {
    // Find the original credit entry for this customer & partnership (prefer matching conversion or latest non-reversed credit)
    const credits = await CommissionLedger.find({
      companyId: conversion.companyId,
      affiliateUserId: conversion.affiliateUserId,
      partnershipId: conversion.partnershipId,
      entryType: { $in: ['commission_credit', 'renewal_credit'] },
      status: { $ne: COMMISSION_STATUS.REVERSED }, })
      .sort({ createdAt: -1 })
      .session(session || null);

    if (credits.length === 0) {
      return null; }

    const originalCredit = credits[0];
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

    await createNotification({
      userId: conversion.affiliateUserId,
      companyId: conversion.companyId,
      type: 'commission_reversed',
      title: 'Commission reversed due to refund',
      message: `A ${isPartial ? 'partial ' : ''}refund was recorded for event ${conversion.eventId}.`,
      link: '/affiliate/earnings', });

    return reversalEntry; });
}

export async function maturePendingCommissions() {
  const now = new Date();
  const res = await CommissionLedger.updateMany(
    {
      status: COMMISSION_STATUS.PENDING,
      availableAt: { $lte: now }, },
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
