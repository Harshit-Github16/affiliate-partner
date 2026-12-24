import mongoose from 'mongoose';

const CompanyRegistrationRequestSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true, maxlength: 140 },
    website: { type: String, required: true, trim: true, maxlength: 500 },
    businessEmail: { type: String, required: true, lowercase: true, trim: true },
    contactPerson: { type: String, required: true, trim: true, maxlength: 120 },
    mobile: { type: String, required: true, trim: true, maxlength: 24 },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    expectedPartners: { type: String, default: '', trim: true, maxlength: 40 },
    message: { type: String, default: '', trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ['pending_verification', 'new', 'reviewing', 'approved', 'rejected'],
      default: 'pending_verification',
      index: true,
    },
    adminNotes: { type: String, default: '', trim: true, maxlength: 2000 },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
    setupCompanyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', default: null },
    setupStartedAt: { type: Date, default: null },
    ipAddress: { type: String, default: '' },
    verificationOtpHash: { type: String, select: false },
    verificationOtpExpiresAt: { type: Date, select: false },
    verificationOtpAttempts: { type: Number, default: 0, select: false },
    emailVerifiedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

CompanyRegistrationRequestSchema.index({ companyName: 'text', businessEmail: 'text' });

export default mongoose.models.CompanyRegistrationRequest ||
  mongoose.model('CompanyRegistrationRequest', CompanyRegistrationRequestSchema);
