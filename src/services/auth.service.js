import {
  USER_STATUS,
  ROLES,
  PARTNERSHIP_STATUS,
} from '@/lib/constants';
import { hashPassword, verifyPassword } from '@/lib/auth';
import {
  decryptString,
  encryptString,
  generateToken,
  generateTotpSecret,
  sha256,
  verifyTotpCode,
} from '@/lib/crypto';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '@/lib/errors';
import { connectDB } from '@/lib/mongodb';
import { createSession, revokeAllUserSessions, revokeSession } from '@/lib/session';
import { enqueueEmailJob } from '@/jobs/queues';
import { recordAuditLog } from './audit.service';
import User from '@/models/User';
import AffiliateProfile from '@/models/AffiliateProfile';
import AuthToken from '@/models/AuthToken';
import Company from '@/models/Company';
import Partnership from '@/models/Partnership';

export async function registerAffiliate(input, meta = {}) {
  await connectDB();
  const existing = await User.findOne({ email: input.email }).lean();
  if (existing) {
    throw new ConflictError('An account with this email already exists'); }

  const passwordHash = await hashPassword(input.password);
  const now = new Date();
  const user = await User.create({
    name: input.name,
    email: input.email,
    mobile: input.mobile || '',
    passwordHash,
    role: ROLES.AFFILIATE,
    status: USER_STATUS.ACTIVE,
    emailVerifiedAt: now, });

  await AffiliateProfile.create({
    userId: user._id,
    affiliateType: input.affiliateType || 'affiliate',
    category: input.category || 'General',
    website: input.website || '', });

  const { rawToken, expiresAt } = await createSession({
    user,
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
    mfaVerified: false, });

  await recordAuditLog({
    actorUserId: user._id,
    actorRole: ROLES.AFFILIATE,
    action: 'affiliate.registered',
    resourceType: 'User',
    resourceId: user._id,
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent, });

  return {
    rawToken,
    expiresAt,
    user: sanitizeUser(user), };
}

export async function verifyEmailToken(rawToken) {
  await connectDB();
  const tokenHash = sha256(rawToken);
  const tokenDoc = await AuthToken.findOne({
    tokenHash,
    type: 'email_verification',
    usedAt: null,
    expiresAt: { $gt: new Date() }, });

  if (!tokenDoc) {
    throw new ValidationError('Verification link is invalid or has expired'); }

  const user = await User.findById(tokenDoc.userId);
  if (!user) {
    throw new NotFoundError('User account not found'); }

  user.status = USER_STATUS.ACTIVE;
  user.emailVerifiedAt = new Date();
  await user.save();

  tokenDoc.usedAt = new Date();
  await tokenDoc.save();

  return {
    verified: true,
    email: user.email, };
}

export async function loginUser({ email, password, totpCode }, meta = {}) {
  await connectDB();
  const user = await User.findOne({ email }).select('+passwordHash +mfaSecretEncrypted');
  if (!user) {
    throw new UnauthorizedError('Invalid email or password'); }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw new ForbiddenError('Account temporarily locked due to multiple failed login attempts'); }

  if (user.status === USER_STATUS.SUSPENDED) {
    throw new ForbiddenError('Your account has been suspended'); }

  if (user.status === USER_STATUS.PENDING_INVITE || !user.passwordHash) {
    throw new ForbiddenError('Please accept your account invitation link to set your password first'); }

  if (user.status === USER_STATUS.PENDING_VERIFICATION) {
    user.status = USER_STATUS.ACTIVE;
    user.emailVerifiedAt = user.emailVerifiedAt || new Date(); }

  const valid = await verifyPassword(user.passwordHash, password);
  if (!valid) {
    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
    if (user.failedLoginAttempts >= 5) {
      user.lockedUntil = new Date(Date.now() + 15 * 60 * 1000); }
    await user.save();
    throw new UnauthorizedError('Invalid email or password'); }

  if (user.mfaEnabled) {
    if (!totpCode) {
      return { mfaRequired: true }; }
    const secret = decryptString(user.mfaSecretEncrypted);
    if (!verifyTotpCode(secret, totpCode)) {
      throw new UnauthorizedError('Invalid two-factor authentication code'); } }

  let company = null;
  if (user.role === ROLES.COMPANY_ADMIN) {
    company = await Company.findById(user.companyId).lean();
    if (!company) {
      throw new ForbiddenError('No company found for this account'); }
    if (company.status === 'suspended') {
      throw new ForbiddenError('Your company account is currently suspended'); } }

  user.failedLoginAttempts = 0;
  user.lockedUntil = null;
  user.lastLoginAt = new Date();
  await user.save();

  const { rawToken, expiresAt } = await createSession({
    user,
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
    mfaVerified: user.mfaEnabled, });

  await recordAuditLog({
    actorUserId: user._id,
    actorRole: user.role,
    companyId: user.companyId || null,
    action: 'auth.login',
    resourceType: 'User',
    resourceId: user._id,
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent, });

  return {
    mfaRequired: false,
    rawToken,
    expiresAt,
    user: sanitizeUser(user, company), };
}

export async function logoutUser(rawToken, user = null) {
  await revokeSession(rawToken);
  if (user) {
    await recordAuditLog({
      actorUserId: user._id,
      actorRole: user.role,
      companyId: user.companyId || null,
      action: 'auth.logout',
      resourceType: 'User',
      resourceId: user._id, }); }
}

export async function requestPasswordReset(email) {
  await connectDB();
  const user = await User.findOne({ email });
  if (!user) {
    return { sent: true }; }

  const rawToken = generateToken(24);
  await AuthToken.create({
    tokenHash: sha256(rawToken),
    type: 'password_reset',
    userId: user._id,
    email: user.email,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000), });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || 'http://localhost:3000';
  const resetUrl = `${appUrl}/reset-password?token=${rawToken}`;

  await enqueueEmailJob({
    to: user.email,
    subject: 'Reset your GrowPartner password',
    html: `<p>Click to reset your password: <a href="${resetUrl}">${resetUrl}</a></p>`,
    text: `Reset your password: ${resetUrl}`, });

  const payload = { sent: true };
  if (process.env.NODE_ENV !== 'production') {
    payload.devResetToken = rawToken; }
  return payload;
}

export async function resetPassword({ token, password }) {
  await connectDB();
  const tokenHash = sha256(token);
  const tokenDoc = await AuthToken.findOne({
    tokenHash,
    type: 'password_reset',
    usedAt: null,
    expiresAt: { $gt: new Date() }, });

  if (!tokenDoc) {
    throw new ValidationError('Password reset link is invalid or expired'); }

  const user = await User.findById(tokenDoc.userId);
  if (!user) {
    throw new NotFoundError('User not found'); }

  user.passwordHash = await hashPassword(password);
  user.failedLoginAttempts = 0;
  user.lockedUntil = null;
  if (user.status === USER_STATUS.PENDING_VERIFICATION) {
    user.status = USER_STATUS.ACTIVE;
    user.emailVerifiedAt = new Date(); }
  await user.save();

  tokenDoc.usedAt = new Date();
  await tokenDoc.save();

  await revokeAllUserSessions(user._id);

  await recordAuditLog({
    actorUserId: user._id,
    actorRole: user.role,
    companyId: user.companyId || null,
    action: 'auth.password_reset',
    resourceType: 'User',
    resourceId: user._id, });

  return { reset: true };
}

export async function acceptInvitation({ token, password, name }) {
  await connectDB();
  const tokenHash = sha256(token);
  const tokenDoc = await AuthToken.findOne({
    tokenHash,
    type: { $in: ['company_admin_invite', 'affiliate_invite'] },
    usedAt: null,
    expiresAt: { $gt: new Date() }, });

  if (!tokenDoc) {
    throw new ValidationError('Invitation link is invalid or expired'); }

  const user = await User.findById(tokenDoc.userId).select('+passwordHash');
  if (!user) {
    throw new NotFoundError('Invited user account not found'); }

  if (!user.passwordHash && !password) {
    throw new ValidationError('Password is required to claim your account'); }

  if (password) {
    user.passwordHash = await hashPassword(password); }
  if (name) {
    user.name = name; }
  user.status = USER_STATUS.ACTIVE;
  user.emailVerifiedAt = user.emailVerifiedAt || new Date();
  await user.save();

  if (tokenDoc.type === 'affiliate_invite' && tokenDoc.metadata?.partnershipId) {
    await Partnership.updateOne(
      {
        _id: tokenDoc.metadata.partnershipId,
        affiliateUserId: user._id,
        status: PARTNERSHIP_STATUS.PENDING_ACCEPTANCE, },
      {
        $set: {
          status: PARTNERSHIP_STATUS.ACTIVE,
          acceptedAt: new Date(), }, }
    ); }

  tokenDoc.usedAt = new Date();
  await tokenDoc.save();

  await recordAuditLog({
    actorUserId: user._id,
    actorRole: user.role,
    companyId: user.companyId || null,
    action: 'auth.invite_accepted',
    resourceType: 'User',
    resourceId: user._id,
    details: { inviteType: tokenDoc.type }, });

  return {
    accepted: true,
    role: user.role,
    email: user.email, };
}

export async function setupMfa(userId) {
  await connectDB();
  const user = await User.findById(userId);
  if (!user) throw new NotFoundError('User not found');
  if (![ROLES.SUPER_ADMIN, ROLES.COMPANY_ADMIN].includes(user.role)) {
    throw new ForbiddenError('MFA is reserved for privileged admin roles'); }

  const secret = generateTotpSecret();
  user.mfaSecretEncrypted = encryptString(secret);
  await user.save();

  const otpauthUrl = `otpauth://totp/GrowPartner:${encodeURIComponent(user.email)}?secret=${secret}&issuer=GrowPartner`;
  return { secret, otpauthUrl };
}

export async function enableMfa(userId, code) {
  await connectDB();
  const user = await User.findById(userId).select('+mfaSecretEncrypted');
  if (!user || !user.mfaSecretEncrypted) {
    throw new ValidationError('MFA setup has not been initiated'); }
  const secret = decryptString(user.mfaSecretEncrypted);
  if (!verifyTotpCode(secret, code)) {
    throw new ValidationError('Invalid 6-digit authenticator code'); }
  user.mfaEnabled = true;
  await user.save();
  return { mfaEnabled: true };
}

export async function disableMfa(userId, code) {
  await connectDB();
  const user = await User.findById(userId).select('+mfaSecretEncrypted');
  if (!user || !user.mfaEnabled) {
    throw new ValidationError('MFA is not currently enabled'); }
  const secret = decryptString(user.mfaSecretEncrypted);
  if (!verifyTotpCode(secret, code)) {
    throw new ValidationError('Invalid 6-digit authenticator code'); }
  user.mfaEnabled = false;
  user.mfaSecretEncrypted = null;
  await user.save();
  return { mfaEnabled: false };
}

export function sanitizeUser(user, company = null) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    mobile: user.mobile || '',
    role: user.role,
    status: user.status,
    companyId: user.companyId ? String(user.companyId) : null,
    company: company
      ? {
          id: String(company._id),
          name: company.name,
          slug: company.slug,
          status: company.status,
          defaultCurrency: company.settings?.defaultCurrency || 'INR', }
      : null,
    mfaEnabled: Boolean(user.mfaEnabled),
    avatarUrl: user.avatarUrl || '',
    lastLoginAt: user.lastLoginAt, };
}
