import mongoose from 'mongoose';

const AuthTokenSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true, unique: true, index: true },
    type: {
      type: String,
      enum: ['email_verification', 'password_reset', 'company_admin_invite', 'affiliate_invite'],
      required: true,
      index: true, },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date, default: null }, },
  { timestamps: true }
);

AuthTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.models.AuthToken || mongoose.model('AuthToken', AuthTokenSchema);
