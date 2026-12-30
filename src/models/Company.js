import mongoose from 'mongoose';
import {
  ATTRIBUTION_MODELS,
  CODE_PRIORITY_POLICIES,
  COMPANY_STATUS,
  DEFAULT_ATTRIBUTION_WINDOW_DAYS,
  DEFAULT_MIN_PAYOUT_MINOR,
} from '@/lib/constants';

const CompanySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    website: { type: String, required: true, trim: true },
    businessEmail: { type: String, required: true, lowercase: true, trim: true },
    contactPerson: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true, index: true },
    logoUrl: { type: String, default: '' },
    description: { type: String, default: '', maxlength: 2000 },
    publicProfile: {
      benefits: { type: [{ type: String, trim: true, maxlength: 180 }], default: [] },
      plans: { type: [{ name: { type: String, required: true, trim: true, maxlength: 100 }, price: { type: String, trim: true, maxlength: 100, default: '' }, details: { type: String, trim: true, maxlength: 500, default: '' } }], default: [] },
    },
    isPublic: { type: Boolean, default: false, index: true },
    onboardingVerificationPending: { type: Boolean, default: false },
    status: {
      type: String,
      enum: Object.values(COMPANY_STATUS),
      default: COMPANY_STATUS.ACTIVE,
      index: true, },
    settings: {
      attributionWindowDays: { type: Number, default: DEFAULT_ATTRIBUTION_WINDOW_DAYS, min: 1, max: 365 },
      attributionModel: {
        type: String,
        enum: Object.values(ATTRIBUTION_MODELS),
        default: ATTRIBUTION_MODELS.LAST_CLICK, },
      codePriority: {
        type: String,
        enum: Object.values(CODE_PRIORITY_POLICIES),
        default: CODE_PRIORITY_POLICIES.MANUAL_OVER_LINK, },
      defaultCurrency: { type: String, default: 'INR', uppercase: true },
      minPayoutMinor: { type: Number, default: DEFAULT_MIN_PAYOUT_MINOR, min: 0 },
      commissionHoldDays: { type: Number, default: 0, min: 0, max: 180 },
      taxTdsEnabled: { type: Boolean, default: false },
      taxTdsRateBps: { type: Number, default: 0, min: 0, max: 3000 },
      autoApproveApplications: { type: Boolean, default: false },
      allowRenewalCommissions: { type: Boolean, default: true }, },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, },
  { timestamps: true }
);

CompanySchema.index({ name: 'text', category: 'text' });

export default mongoose.models.Company || mongoose.model('Company', CompanySchema);
