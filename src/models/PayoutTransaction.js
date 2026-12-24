import mongoose from 'mongoose';

const PayoutTransactionSchema = new mongoose.Schema(
  {
    payoutRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PayoutRequest',
      required: true,
      index: true, },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    affiliateUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amountMinor: { type: Number, required: true, min: 1 },
    currency: { type: String, required: true, uppercase: true, default: 'INR' },
    paymentMethod: {
      type: String,
      enum: ['bank_transfer', 'upi', 'manual'],
      required: true, },
    paymentReference: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['initiated', 'succeeded', 'failed'],
      required: true,
      index: true, },
    evidenceType: { type: String, enum: ['manual_recorded', 'provider_confirmed', 'legacy_unknown'], default: 'legacy_unknown' },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recordedAt: { type: Date, default: Date.now },
    notes: { type: String, default: '' }, },
  { timestamps: true }
);

PayoutTransactionSchema.index({ companyId: 1, recordedAt: -1 });

export default mongoose.models.PayoutTransaction ||
  mongoose.model('PayoutTransaction', PayoutTransactionSchema);
