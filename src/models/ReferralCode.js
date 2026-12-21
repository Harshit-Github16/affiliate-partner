import mongoose from 'mongoose';

const ReferralCodeSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    partnershipId: { type: mongoose.Schema.Types.ObjectId, ref: 'Partnership', required: true, index: true },
    affiliateUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    code: { type: String, required: true, uppercase: true, trim: true, maxlength: 40 },
    type: {
      type: String,
      enum: ['referral', 'promo'],
      default: 'referral', },
    isActive: { type: Boolean, default: true, index: true },
    expiresAt: { type: Date, default: null },
    maxUses: { type: Number, default: null, min: 1 },
    usageCount: { type: Number, default: 0, min: 0 },
    clicksCount: { type: Number, default: 0, min: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, },
  { timestamps: true }
);

ReferralCodeSchema.index({ companyId: 1, code: 1 }, { unique: true });
ReferralCodeSchema.index({ affiliateUserId: 1, companyId: 1 });

export default mongoose.models.ReferralCode || mongoose.model('ReferralCode', ReferralCodeSchema);
