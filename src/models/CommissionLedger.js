import mongoose from 'mongoose';
import { COMMISSION_STATUS } from '@/lib/constants';

const CommissionLedgerSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    affiliateUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    partnershipId: { type: mongoose.Schema.Types.ObjectId, ref: 'Partnership', required: true, index: true },
    conversionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversion', default: null, index: true },
    parentLedgerId: { type: mongoose.Schema.Types.ObjectId, ref: 'CommissionLedger', default: null },
    entryType: {
      type: String,
      enum: [ 'commission_credit', 'renewal_credit', 'refund_reversal', 'partial_refund_reversal', 'payout_debit', 'payout_refund_credit', 'tds_deduction',
      ],
      required: true, },
    direction: {
      type: String,
      enum: ['credit', 'debit'],
      required: true, },
    amountMinor: { type: Number, required: true, min: 0 },
    tdsMinor: { type: Number, default: 0, min: 0 },
    netAmountMinor: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, uppercase: true, default: 'INR' },
    status: {
      type: String,
      enum: Object.values(COMMISSION_STATUS),
      required: true,
      index: true, },
    availableAt: { type: Date, default: null },
    payoutRequestId: { type: mongoose.Schema.Types.ObjectId, ref: 'PayoutRequest', default: null, index: true },
    ruleSnapshot: { type: mongoose.Schema.Types.Mixed, default: null },
    idempotencyKey: { type: String, required: true, unique: true, index: true },
    notes: { type: String, default: '' }, },
  { timestamps: true }
);

CommissionLedgerSchema.index({ affiliateUserId: 1, companyId: 1, status: 1 });
CommissionLedgerSchema.index({ companyId: 1, createdAt: -1 });

export default mongoose.models.CommissionLedger ||
  mongoose.model('CommissionLedger', CommissionLedgerSchema);
