import mongoose from 'mongoose';

const AffiliateProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    affiliateType: {
      type: String,
      enum: ['affiliate', 'influencer', 'creator'],
      default: 'affiliate',
      index: true, },
    category: { type: String, trim: true, default: 'General', index: true },
    bio: { type: String, trim: true, default: '', maxlength: 1500 },
    website: { type: String, trim: true, default: '' },
    profileImage: { type: String, default: '' },
    socialLinks: {
      instagram: { type: String, trim: true, default: '' },
      youtube: { type: String, trim: true, default: '' },
      twitter: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' }, },
    payoutDetailsEncrypted: { type: String, default: null, select: false },
    payoutDetailsMasked: {
      method: { type: String, default: 'india' },
      bankCountry: { type: String, default: '' },
      currency: { type: String, default: '' },
      accountHolderName: { type: String, default: '' },
      bankAccountLast4: { type: String, default: '' },
      ifsc: { type: String, default: '' },
      upiIdMasked: { type: String, default: '' },
      panMasked: { type: String, default: '' },
      hasPayoutDetails: { type: Boolean, default: false }, },
    fraudFlagsCount: { type: Number, default: 0 },
    fraudNotes: { type: String, default: '' }, },
  { timestamps: true }
);

export default mongoose.models.AffiliateProfile ||
  mongoose.model('AffiliateProfile', AffiliateProfileSchema);
