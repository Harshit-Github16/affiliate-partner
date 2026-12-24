import mongoose from 'mongoose';
import { PAYOUT_STATUS } from '@/lib/constants';

const PayoutRequestSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    affiliateUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    requestedAmountMinor: { type: Number, required: true, min: 1 },
    tdsMinor: { type: Number, default: 0, min: 0 },
    netPayableMinor: { type: Number, required: true, min: 1 },
    currency: { type: String, required: true, uppercase: true, default: 'INR' },
    settlementEvidence: { type: String, enum: ['unconfirmed', 'manual_recorded', 'provider_confirmed', 'legacy_unknown'], default: 'legacy_unknown' },
    status: {
      type: String,
      enum: Object.values(PAYOUT_STATUS),
      default: PAYOUT_STATUS.PENDING,
      index: true, },
    payoutDetailsSnapshotEncrypted: { type: String, required: true, select: false },
    payoutDetailsMasked: {
      method: { type: String, default: 'india' },
      bankCountry: { type: String, default: '' },
      currency: { type: String, default: '' },
      accountHolderName: { type: String, default: '' },
      bankAccountLast4: { type: String, default: '' },
      ifsc: { type: String, default: '' },
      upiIdMasked: { type: String, default: '' },
      panMasked: { type: String, default: '' }, },
    ledgerEntryIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'CommissionLedger' }],
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
    rejectionReason: { type: String, default: '' },
    failureReason: { type: String, default: '' },
    idempotencyKey: { type: String, required: true, unique: true },
    notes: { type: String, default: '' }, },
  { timestamps: true }
);

PayoutRequestSchema.index({ companyId: 1, status: 1, createdAt: -1 });
PayoutRequestSchema.index({ affiliateUserId: 1, createdAt: -1 });

export default mongoose.models.PayoutRequest ||
  mongoose.model('PayoutRequest', PayoutRequestSchema);
