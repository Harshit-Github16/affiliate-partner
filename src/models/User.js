import mongoose from 'mongoose';
import { ROLES, USER_STATUS } from '@/lib/constants';

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    mobile: { type: String, trim: true, default: '' },
    passwordHash: { type: String, default: null, select: false },
    role: {
      type: String,
      enum: Object.values(ROLES),
      required: true,
      index: true, },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      default: null,
      index: true, },
    status: {
      type: String,
      enum: Object.values(USER_STATUS),
      default: USER_STATUS.PENDING_VERIFICATION,
      index: true, },
    emailVerifiedAt: { type: Date, default: null },
    mfaEnabled: { type: Boolean, default: false },
    mfaSecretEncrypted: { type: String, default: null, select: false },
    avatarUrl: { type: String, default: '' },
    lastLoginAt: { type: Date, default: null },
    failedLoginAttempts: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null }, },
  { timestamps: true }
);

UserSchema.index({ companyId: 1, role: 1 });
UserSchema.index({ role: 1, status: 1 });

export default mongoose.models.User || mongoose.model('User', UserSchema);
