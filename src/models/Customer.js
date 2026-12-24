import mongoose from 'mongoose';

const CustomerSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    externalCustomerId: { type: String, required: true, trim: true },
    identitySource: { type: String, enum: ['browser_unverified', 'server_asserted', 'legacy_unverified'], default: 'legacy_unverified', index: true },
    email: { type: String, lowercase: true, trim: true, default: '' },
    name: { type: String, trim: true, default: '' },
    affiliateUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    partnershipId: { type: mongoose.Schema.Types.ObjectId, ref: 'Partnership', required: true, index: true },
    referralCodeId: { type: mongoose.Schema.Types.ObjectId, ref: 'ReferralCode', required: true },
    referralCode: { type: String, required: true, uppercase: true },
    attributionSource: {
      type: String,
      enum: ['link', 'manual_promo'],
      default: 'link', },
    attributedAt: { type: Date, default: Date.now },
    firstConversionAt: { type: Date, default: null },
    totalRevenueMinor: { type: Number, default: 0 },
    totalConversions: { type: Number, default: 0 },
    currentPlan: {
      id: { type: String, default: '' },
      name: { type: String, default: '' },
      billingCycle: { type: String, default: '' },
      orderId: { type: String, default: '' },
      originalPriceMinor: { type: Number, min: 0, default: null },
      discountMinor: { type: Number, min: 0, default: null },
      payableAmountMinor: { type: Number, min: 0, default: null },
      currency: { type: String, uppercase: true, default: 'INR' },
      startsAt: { type: Date, default: null },
      endsAt: { type: Date, default: null },
      syncedAt: { type: Date, default: null },
    }, },
  { timestamps: true }
);

CustomerSchema.index({ companyId: 1, externalCustomerId: 1 }, { unique: true });
CustomerSchema.index({ affiliateUserId: 1, createdAt: -1 });
CustomerSchema.index({ companyId: 1, createdAt: -1 });

export default mongoose.models.Customer || mongoose.model('Customer', CustomerSchema);
