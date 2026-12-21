import mongoose from 'mongoose';
import { ATTRIBUTION_MODELS } from '@/lib/constants';

const ReferralAttributionSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    visitorId: { type: String, required: true, trim: true, index: true },
    externalCustomerId: { type: String, default: null, trim: true, index: true },
    affiliateUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    partnershipId: { type: mongoose.Schema.Types.ObjectId, ref: 'Partnership', required: true },
    referralCodeId: { type: mongoose.Schema.Types.ObjectId, ref: 'ReferralCode', required: true },
    code: { type: String, required: true, uppercase: true },
    source: {
      type: String,
      enum: ['link', 'manual_promo'],
      default: 'link', },
    attributionModel: {
      type: String,
      enum: Object.values(ATTRIBUTION_MODELS),
      default: ATTRIBUTION_MODELS.LAST_CLICK, },
    ipHash: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    landingUrl: { type: String, default: '' },
    referrerUrl: { type: String, default: '' },
    plan: {
      id: { type: String, default: '' },
      name: { type: String, default: '' },
      billingCycle: { type: String, default: '' },
      originalPriceMinor: { type: Number, min: 0, default: null },
      discountMinor: { type: Number, min: 0, default: null },
      payableAmountMinor: { type: Number, min: 0, default: null },
      currency: { type: String, uppercase: true, default: 'INR' },
    },
    attributedAt: { type: Date, default: Date.now, index: true },
    expiresAt: { type: Date, required: true }, },
  { timestamps: true }
);

ReferralAttributionSchema.index({ companyId: 1, visitorId: 1, attributedAt: -1 });
ReferralAttributionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.models.ReferralAttribution ||
  mongoose.model('ReferralAttribution', ReferralAttributionSchema);
