import mongoose from 'mongoose';
import { COMMISSION_TYPE, PARTNERSHIP_STATUS } from '@/lib/constants';

const PartnershipSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    affiliateUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    affiliateProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AffiliateProfile',
      required: true, },
    programId: { type: mongoose.Schema.Types.ObjectId, ref: 'CompanyProgram', default: null },
    status: {
      type: String,
      enum: Object.values(PARTNERSHIP_STATUS),
      default: PARTNERSHIP_STATUS.PENDING_SETUP,
      index: true, },
    source: {
      type: String,
      enum: ['application', 'direct_invite'],
      default: 'application', },
    notes: { type: String, default: '', maxlength: 1000 },
    commissionOverride: {
      commissionType: {
        type: String,
        enum: [...Object.values(COMMISSION_TYPE), null],
        default: null, },
      commissionValue: { type: Number, default: null, min: 0 },
      renewalCommissionType: {
        type: String,
        enum: [...Object.values(COMMISSION_TYPE), null],
        default: null, },
      renewalCommissionValue: { type: Number, default: null, min: 0 }, },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    approvedAt: { type: Date, default: null },
    acceptedAt: { type: Date, default: null }, },
  { timestamps: true }
);

PartnershipSchema.index({ companyId: 1, affiliateUserId: 1 }, { unique: true });
PartnershipSchema.index({ affiliateUserId: 1, status: 1 });
PartnershipSchema.index({ companyId: 1, status: 1 });

export default mongoose.models.Partnership || mongoose.model('Partnership', PartnershipSchema);
