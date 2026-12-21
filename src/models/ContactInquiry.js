import mongoose from 'mongoose';

const ContactInquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true },
    companyName: { type: String, trim: true, default: '', maxlength: 140 },
    inquiryType: {
      type: String,
      enum: ['company_onboarding', 'affiliate_support', 'influencer_partnership', 'general'],
      default: 'general', },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    ipAddress: { type: String, default: '' },
    status: {
      type: String,
      enum: ['new', 'reviewed', 'resolved'],
      default: 'new', }, },
  { timestamps: true }
);

export default mongoose.models.ContactInquiry ||
  mongoose.model('ContactInquiry', ContactInquirySchema);
