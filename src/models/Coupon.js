import mongoose from 'mongoose';

const CouponSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    code: { type: String, required: true, uppercase: true, trim: true, maxlength: 40 },
    description: { type: String, default: '', maxlength: 500 },
    discountType: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: true, },
    // Percentage in basis points (1000 = 10%); fixed in integer minor units
    discountValue: { type: Number, required: true, min: 1 },
    expiresAt: { type: Date, default: null },
    usageLimit: { type: Number, default: null, min: 1 },
    usageCount: { type: Number, default: 0, min: 0 },
    planRestrictions: { type: [String], default: [] },
    assignedAffiliateUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    assignedPartnershipId: { type: mongoose.Schema.Types.ObjectId, ref: 'Partnership', default: null },
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, },
  { timestamps: true }
);

CouponSchema.index({ companyId: 1, code: 1 }, { unique: true });

export default mongoose.models.Coupon || mongoose.model('Coupon', CouponSchema);
