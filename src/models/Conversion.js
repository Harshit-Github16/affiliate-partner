import mongoose from 'mongoose';
import { CONVERSION_EVENT_TYPES } from '@/lib/constants';

const ConversionSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    eventId: { type: String, required: true, trim: true },
    originalConversionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversion', default: null, index: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    externalCustomerId: { type: String, required: true, trim: true },
    affiliateUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    partnershipId: { type: mongoose.Schema.Types.ObjectId, ref: 'Partnership', required: true, index: true },
    referralCodeId: { type: mongoose.Schema.Types.ObjectId, ref: 'ReferralCode', required: true },
    referralCode: { type: String, required: true, uppercase: true },
    eventType: {
      type: String,
      enum: Object.values(CONVERSION_EVENT_TYPES),
      required: true,
      index: true, },
    paymentStatus: {
      type: String,
      enum: ['paid', 'refunded', 'partially_refunded', 'cancelled', 'failed'],
      required: true, },
    amountMinor: { type: Number, required: true, min: 0 },
    originalPriceMinor: { type: Number, min: 0, default: null },
    discountMinor: { type: Number, min: 0, default: null },
    taxAmountMinor: { type: Number, min: 0, default: null },
    refundedAmountMinor: { type: Number, default: 0, min: 0 },
    currency: { type: String, required: true, uppercase: true, default: 'INR' },
    couponCode: { type: String, uppercase: true, default: null },
    plan: {
      id: { type: String, default: '' },
      name: { type: String, default: '' },
      billingCycle: { type: String, default: '' }, },
    commissionRuleSnapshot: { type: mongoose.Schema.Types.Mixed, default: null },
    rawPayloadHash: { type: String, default: '' },
    processingStatus: { type: String, enum: ['processing', 'processed', 'failed', 'legacy_unknown'], default: 'legacy_unknown', index: true },
    occurredAt: { type: Date, default: Date.now, index: true }, },
  { timestamps: true }
);

ConversionSchema.index({ companyId: 1, eventId: 1 }, { unique: true });
ConversionSchema.index({ companyId: 1, occurredAt: -1 });
ConversionSchema.index({ affiliateUserId: 1, occurredAt: -1 });

export default mongoose.models.Conversion || mongoose.model('Conversion', ConversionSchema);
