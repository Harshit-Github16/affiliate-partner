import mongoose from 'mongoose';
import { APPLICATION_STATUS } from '@/lib/constants';

const AffiliateApplicationSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    affiliateUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    affiliateProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AffiliateProfile',
      required: true, },
    pitch: { type: String, default: '', maxlength: 2000 },
    promotionalChannels: { type: String, default: '', maxlength: 500 },
    status: {
      type: String,
      enum: Object.values(APPLICATION_STATUS),
      default: APPLICATION_STATUS.PENDING,
      index: true, },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
    rejectionReason: { type: String, default: '', maxlength: 500 }, },
  { timestamps: true }
);

AffiliateApplicationSchema.index({ companyId: 1, affiliateUserId: 1 });
AffiliateApplicationSchema.index({ companyId: 1, status: 1, createdAt: -1 });

export default mongoose.models.AffiliateApplication ||
  mongoose.model('AffiliateApplication', AffiliateApplicationSchema);
