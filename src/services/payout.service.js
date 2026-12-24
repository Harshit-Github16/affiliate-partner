import { COMMISSION_STATUS, PAYOUT_STATUS, ROLES } from '@/lib/constants';
import { decryptJson, encryptJson, generateToken } from '@/lib/crypto';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '@/lib/errors';
import { connectDB, withTransaction } from '@/lib/mongodb';
import { calculatePercentageMinor } from '@/utils/money';
import {
  AffiliateProfile,
  CommissionLedger,
  Company,
  PayoutRequest,
  PayoutTransaction,
  User,
} from '@/models';
import { getAffiliateCompanyBalance } from './commission.service';
import { recordAuditLog } from './audit.service';
import { createNotification } from './notification.service';

export function maskPayoutDetails(details) {
  const acct = String(details.bankAccountNumber || '');
  const last4 = acct.length >= 4 ? acct.slice(-4) : acct;
  const upi = String(details.upiId || '');
  const atIdx = upi.indexOf('@');
  const pan = String(details.pan || '');

  return {
    method: details.method || 'india',
    bankCountry: details.method === 'international' ? details.bankCountry : '',
    currency: details.method === 'international' ? details.currency : '',
    accountHolderName: details.accountHolderName || '',
    bankAccountLast4: last4 ? `••••${last4}` : '',
    ifsc: details.method === 'international' ? '' : details.ifsc || '',
    upiIdMasked: details.method !== 'international' && upi && atIdx > 0 ? `${upi.slice(0, Math.min(3, atIdx))}***${upi.slice(atIdx)}` : '',
    panMasked: details.method !== 'international' && pan.length >= 6 ? `${pan.slice(0, 2)}••••${pan.slice(-2)}` : '',
    hasPayoutDetails: Boolean(
      details.accountHolderName && (details.method === 'international' ? acct.length >= 6 && details.swiftCode && details.bankCountry && details.currency : (acct.length >= 6 && details.ifsc) || upi.includes('@'))
    ), };
}

export async function updateAffiliatePayoutDetails(affiliateUserId, details) {
  await connectDB();
  const profile = await AffiliateProfile.findOne({ userId: affiliateUserId });
  if (!profile) throw new NotFoundError('Affiliate profile not found');

  const encrypted = encryptJson(details);
  const masked = maskPayoutDetails(details);

  profile.payoutDetailsEncrypted = encrypted;
  profile.payoutDetailsMasked = masked;
  await profile.save();

  return masked;
}

export async function requestAffiliatePayout({
  affiliateUserId,
  companyId,
  amountMinor = null,
  notes = '',
  idempotencyKey = null,
}) {
  await connectDB();
  const key = idempotencyKey || `payout:${affiliateUserId}:${companyId}:${generateToken(8)}`;
  const existing = await PayoutRequest.findOne({ idempotencyKey: key }).lean();
  if (existing) return existing;

  const [company, profile, balance] = await Promise.all([
    Company.findById(companyId).lean(),
    AffiliateProfile.findOne({ userId: affiliateUserId }).select('+payoutDetailsEncrypted').lean(),
    getAffiliateCompanyBalance(affiliateUserId, companyId),
  ]);

  if (!company) throw new NotFoundError('Company not found');
  if (!profile || !profile.payoutDetailsEncrypted) {
    throw new ValidationError('Please configure your bank/payout details before requesting a payout'); }
  if (profile.payoutDetailsMasked?.method === 'international') {
    throw new ValidationError('International payouts are not yet available. Please contact support before requesting a payout.'); }

  const minPayoutMinor = company.settings?.minPayoutMinor ?? 50000;
  if (balance.availableMinor < minPayoutMinor) {
    throw new ValidationError( `Available balance is below minimum payout threshold (${minPayoutMinor / 100} ${company.settings?.defaultCurrency || 'INR'})`
    ); }

  const targetAmount = amountMinor || balance.availableMinor;
  if (targetAmount > balance.availableMinor) {
    throw new ValidationError('Requested payout exceeds available balance'); }
  if (targetAmount < minPayoutMinor) {
    throw new ValidationError('Requested payout is below company minimum threshold'); }

  return withTransaction(async (session) => {
    const availableEntries = await CommissionLedger.find({
      affiliateUserId,
      companyId,
      direction: 'credit',
      status: COMMISSION_STATUS.AVAILABLE,
      payoutRequestId: null, })
      .sort({ createdAt: 1 })
      .session(session || null);

    const selectedEntries = [];
    let accumulatedMinor = 0;
    for (const entry of availableEntries) {
      if (accumulatedMinor >= targetAmount) break;
      selectedEntries.push(entry);
      accumulatedMinor += entry.amountMinor; }

    if (accumulatedMinor < targetAmount || targetAmount < minPayoutMinor) {
      throw new ConflictError('Concurrent payout lock detected; insufficient unlocked commissions'); }

    // If partial payout leaves a remainder in the last selected entry, split it cleanly
    const excessMinor = accumulatedMinor - targetAmount;
    const lastEntry = selectedEntries[selectedEntries.length - 1];
    if (excessMinor > 0 && lastEntry) {
      const lockedPortion = lastEntry.amountMinor - excessMinor;
      await CommissionLedger.updateOne(
        { _id: lastEntry._id, status: COMMISSION_STATUS.AVAILABLE, payoutRequestId: null },
        { $set: { amountMinor: lockedPortion, netAmountMinor: lockedPortion } },
        session ? { session } : {}
      );
      await CommissionLedger.create(
        [
          {
            companyId: lastEntry.companyId,
            affiliateUserId: lastEntry.affiliateUserId,
            partnershipId: lastEntry.partnershipId,
            conversionId: lastEntry.conversionId,
            parentLedgerId: lastEntry._id,
            entryType: lastEntry.entryType,
            direction: 'credit',
            amountMinor: excessMinor,
            tdsMinor: 0,
            netAmountMinor: excessMinor,
            currency: lastEntry.currency,
            status: COMMISSION_STATUS.AVAILABLE,
            availableAt: lastEntry.availableAt,
            ruleSnapshot: lastEntry.ruleSnapshot,
            idempotencyKey: `payout:${key}:remainder`,
            notes: 'Remaining available balance after partial payout request', },
        ],
        session ? { session } : {}
      ); }

    const tdsRateBps = company.settings?.taxTdsEnabled ? company.settings?.taxTdsRateBps || 0 : 0;
    const tdsMinor = tdsRateBps > 0 ? calculatePercentageMinor(targetAmount, tdsRateBps) : 0;
    const netPayableMinor = Math.max(1, targetAmount - tdsMinor);

    const [payout] = await PayoutRequest.create(
      [
        {
          companyId,
          affiliateUserId,
          requestedAmountMinor: targetAmount,
          tdsMinor,
          netPayableMinor,
          currency: company.settings?.defaultCurrency || 'INR',
          status: PAYOUT_STATUS.PENDING,
          settlementEvidence: 'unconfirmed',
          payoutDetailsSnapshotEncrypted: profile.payoutDetailsEncrypted,
          payoutDetailsMasked: profile.payoutDetailsMasked,
          ledgerEntryIds: selectedEntries.map((e) => e._id),
          idempotencyKey: key,
          notes, },
      ],
      session ? { session } : {}
    );

    const lockRes = await CommissionLedger.updateMany(
      {
        _id: { $in: selectedEntries.map((e) => e._id) },
        status: COMMISSION_STATUS.AVAILABLE,
        payoutRequestId: null, },
      {
        $set: {
          status: COMMISSION_STATUS.PROCESSING,
          payoutRequestId: payout._id, }, },
      session ? { session } : {}
    );

    if ((lockRes.modifiedCount || 0) !== selectedEntries.length) {
      throw new ConflictError('Failed to lock commission entries for payout'); }

    const companyAdmins = await User.find({
      companyId,
      role: ROLES.COMPANY_ADMIN,
      status: 'active', })
      .select('_id')
      .lean();

    await Promise.all(
      companyAdmins.map((admin) =>
        createNotification({
          userId: admin._id,
          companyId,
          type: 'payout_requested',
          title: 'New affiliate payout request',
          message: `An affiliate requested a payout of ${(targetAmount / 100).toFixed(2)} ${company.settings?.defaultCurrency || 'INR'}.`,
          link: '/company/commissions?tab=payouts', })
      )
    );

    return payout; });
}

export async function transitionPayoutStatus({ payoutRequestId, input, actor, meta = {} }) {
  await connectDB();
  const payout = await PayoutRequest.findById(payoutRequestId).select('+payoutDetailsSnapshotEncrypted');
  if (!payout) throw new NotFoundError('Payout request not found');

  if (actor.role === ROLES.COMPANY_ADMIN && String(actor.companyId) !== String(payout.companyId)) {
    throw new ForbiddenError('Cross-company payout access is prohibited'); }

  const { action } = input;

  return withTransaction(async (session) => {
    if (action === 'approve') {
      if (payout.status !== PAYOUT_STATUS.PENDING) {
        throw new ValidationError('Only pending payouts can be approved'); }
      payout.status = PAYOUT_STATUS.APPROVED;
      payout.reviewedBy = actor._id;
      payout.reviewedAt = new Date();
      await payout.save(session ? { session } : {}); } else if (action === 'reject') {
      if (![PAYOUT_STATUS.PENDING, PAYOUT_STATUS.APPROVED].includes(payout.status)) {
        throw new ValidationError('Only pending or approved payouts can be rejected'); }
      payout.status = PAYOUT_STATUS.REJECTED;
      payout.reviewedBy = actor._id;
      payout.reviewedAt = new Date();
      payout.rejectionReason = input.rejectionReason || 'Rejected by reviewer';
      await payout.save(session ? { session } : {});

      await CommissionLedger.updateMany(
        { _id: { $in: payout.ledgerEntryIds }, payoutRequestId: payout._id },
        { $set: { status: COMMISSION_STATUS.AVAILABLE, payoutRequestId: null } },
        session ? { session } : {}
      ); } else if (action === 'mark_processing') {
      if (payout.status !== PAYOUT_STATUS.APPROVED) {
        throw new ValidationError('Payout must be approved before marking as processing'); }
      payout.status = PAYOUT_STATUS.PROCESSING;
      await payout.save(session ? { session } : {}); } else if (action === 'mark_paid') {
      if (![PAYOUT_STATUS.APPROVED, PAYOUT_STATUS.PROCESSING].includes(payout.status)) {
        throw new ValidationError('Payout must be approved or processing before marking as paid'); }
      if (!input.paymentReference || !input.paymentMethod) {
        throw new ValidationError('Payment method and payment reference are required to mark payout as paid'); }

      const [tx] = await PayoutTransaction.create(
        [
          {
            payoutRequestId: payout._id,
            companyId: payout.companyId,
            affiliateUserId: payout.affiliateUserId,
            amountMinor: payout.netPayableMinor,
            currency: payout.currency,
            paymentMethod: input.paymentMethod,
            paymentReference: input.paymentReference,
            status: 'succeeded',
            evidenceType: 'manual_recorded',
            recordedBy: actor._id,
            recordedAt: new Date(),
            notes: input.notes || '', },
        ],
        session ? { session } : {}
      );

      payout.status = PAYOUT_STATUS.PAID;
      payout.settlementEvidence = 'manual_recorded';
      payout.reviewedBy = payout.reviewedBy || actor._id;
      payout.reviewedAt = payout.reviewedAt || new Date();
      await payout.save(session ? { session } : {});

      await CommissionLedger.updateMany(
        { _id: { $in: payout.ledgerEntryIds }, payoutRequestId: payout._id },
        { $set: { status: COMMISSION_STATUS.PAID } },
        session ? { session } : {}
      );

      await CommissionLedger.create(
        [
          {
            companyId: payout.companyId,
            affiliateUserId: payout.affiliateUserId,
            partnershipId: (
              await CommissionLedger.findById(payout.ledgerEntryIds[0]).session(session || null)
            )?.partnershipId || payout._id,
            entryType: 'payout_debit',
            direction: 'debit',
            amountMinor: payout.requestedAmountMinor,
            tdsMinor: payout.tdsMinor,
            netAmountMinor: payout.netPayableMinor,
            currency: payout.currency,
            status: COMMISSION_STATUS.PAID,
            payoutRequestId: payout._id,
            idempotencyKey: `payout:${payout._id}:debit`,
            notes: `Payout settled via ${input.paymentMethod} (${input.paymentReference})`, },
        ],
        session ? { session } : {}
      );

      await createNotification({
        userId: payout.affiliateUserId,
        companyId: payout.companyId,
        type: 'payout_paid',
        title: 'Payout recorded by company',
        message: `The company recorded a payout of ${(payout.netPayableMinor / 100).toFixed(2)} ${payout.currency} (Ref: ${input.paymentReference}). This has not been independently verified by a payment provider.`,
        link: '/affiliate/payouts', });

      await recordAuditLog({
        actorUserId: actor._id,
        actorRole: actor.role,
        companyId: payout.companyId,
        action: 'payout.marked_paid',
        resourceType: 'PayoutRequest',
        resourceId: payout._id,
        details: { paymentReference: input.paymentReference, txId: String(tx._id) },
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent, });

      return { payout, transaction: tx }; } else if (action === 'mark_failed') {
      if (![PAYOUT_STATUS.APPROVED, PAYOUT_STATUS.PROCESSING].includes(payout.status)) {
        throw new ValidationError('Only approved or processing payouts can be marked failed'); }

      await PayoutTransaction.create(
        [
          {
            payoutRequestId: payout._id,
            companyId: payout.companyId,
            affiliateUserId: payout.affiliateUserId,
            amountMinor: payout.netPayableMinor,
            currency: payout.currency,
            paymentMethod: input.paymentMethod || 'bank_transfer',
            paymentReference: input.paymentReference || `FAILED-${Date.now()}`,
            status: 'failed',
            recordedBy: actor._id,
            recordedAt: new Date(),
            notes: input.failureReason || 'Payment failed', },
        ],
        session ? { session } : {}
      );

      payout.status = PAYOUT_STATUS.FAILED;
      payout.failureReason = input.failureReason || 'Payment execution failed';
      await payout.save(session ? { session } : {});

      // Release locked commission entries back to available
      await CommissionLedger.updateMany(
        { _id: { $in: payout.ledgerEntryIds }, payoutRequestId: payout._id },
        { $set: { status: COMMISSION_STATUS.AVAILABLE, payoutRequestId: null } },
        session ? { session } : {}
      ); }

    await recordAuditLog({
      actorUserId: actor._id,
      actorRole: actor.role,
      companyId: payout.companyId,
      action: `payout.${action}`,
      resourceType: 'PayoutRequest',
      resourceId: payout._id,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent, });

    return { payout }; });
}

export function revealDecryptedPayoutDetails(payoutOrProfile) {
  if (!payoutOrProfile?.payoutDetailsSnapshotEncrypted && !payoutOrProfile?.payoutDetailsEncrypted) {
    return null; }
  return decryptJson(
    payoutOrProfile.payoutDetailsSnapshotEncrypted || payoutOrProfile.payoutDetailsEncrypted
  );
}
