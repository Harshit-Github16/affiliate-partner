import {
  USER_STATUS,
  ROLES,
  PARTNERSHIP_STATUS,
} from '@/lib/constants';
import { createHmac, randomInt } from 'node:crypto';
import { hashPassword, verifyPassword } from '@/lib/auth';
import { getPublicAppUrl } from '@/lib/app-url';
import {
  decryptString,
  encryptString,
  generateToken,
  generateTotpSecret,
  sha256,
  safeCompare,
  verifyTotpCode,
} from '@/lib/crypto';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '@/lib/errors';
import { connectDB, withTransaction } from '@/lib/mongodb';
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
  if (!process.env.AUTH_SECRET) throw new Error('AUTH_SECRET is required for email OTP verification');
  const existing = await User.findOne({ email: input.email }).lean();
  if (existing) {
    throw new ConflictError('An account with this email already exists');
  }

  const user = await User.create({
    name: input.name,
    email: input.email,
    mobile: input.mobile || '',
    passwordHash: null,
    role: ROLES.AFFILIATE,
    status: USER_STATUS.PENDING_INVITE,
    emailVerifiedAt: null,
  });

  await AffiliateProfile.create({
    userId: user._id,
    affiliateType: input.affiliateType || 'affiliate',
    category: input.category || 'General',
    website: input.website || '',
  });

  const verification = await issueAccountInvite({ user, type: 'affiliate_invite', subject: 'Set up your GrowPartner partner account' });

  await recordAuditLog({
    actorUserId: user._id,
    actorRole: ROLES.AFFILIATE,
    action: 'affiliate.registered',
    resourceType: 'User',
    resourceId: user._id,
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });

  return {
    user: sanitizeUser(user),
    emailDelivery: verification.delivery.delivered ? 'sent' : verification.delivery.queued ? 'queued' : 'unavailable',
    ...(process.env.NODE_ENV === 'test' ? { testInviteToken: verification.token, testInviteOtp: verification.otp } : {}),
  };
}

function hashEmailOtp(email, otp) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error('AUTH_SECRET is required for email OTP verification');
  return createHmac('sha256', secret).update(`${email}:${otp}`).digest('hex');
}

function hashInviteOtp(tokenHash, otp) {
  if (!process.env.AUTH_SECRET) throw new Error('AUTH_SECRET is required for invitation verification');
  return createHmac('sha256', process.env.AUTH_SECRET).update(`invite:${tokenHash}:${otp}`).digest('hex');
}

export async function issueAccountInvite({ user, type, metadata = {}, subject }) {
  if (!process.env.AUTH_SECRET) throw new Error('AUTH_SECRET is required for invitation verification');
  const token = generateToken(24);
  const otp = String(randomInt(0, 1000000)).padStart(6, '0');
  const tokenHash = sha256(token);
  await AuthToken.create({ tokenHash, type, userId: user._id, email: user.email, metadata: { ...metadata, otpHash: hashInviteOtp(tokenHash, otp), otpAttempts: 0 }, expiresAt: new Date(Date.now() + 30 * 60 * 1000) });
  const appUrl = getPublicAppUrl();
  const inviteUrl = `${appUrl}/accept-invite?token=${encodeURIComponent(token)}`;
  const delivery = await enqueueEmailJob({ to: user.email, subject, text: `Open ${inviteUrl} to set your password. Your verification code is ${otp}. The link and code expire in 30 minutes.` });
  return { token, otp, delivery, inviteUrl };
}

export async function issueEmailVerification(user) {
  const token = generateToken(32);
  const otp = String(randomInt(0, 1000000)).padStart(6, '0');
  await AuthToken.updateMany({ userId: user._id, type: 'email_verification', usedAt: null }, { $set: { usedAt: new Date() } });
  await AuthToken.create({ tokenHash: sha256(token), type: 'email_verification', userId: user._id, email: user.email, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), metadata: { otpHash: hashEmailOtp(user.email, otp), otpAttempts: 0, otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000) } });
  const appUrl = getPublicAppUrl();
  const verificationUrl = `${appUrl}/verify-email`;
  const delivery = await enqueueEmailJob({ to: user.email, subject: 'Verify your GrowPartner email', text: `Your verification code is ${otp}. It expires in 10 minutes. Enter it at ${verificationUrl}`, html: `<p>Your GrowPartner verification code is <strong>${otp}</strong>. It expires in 10 minutes.</p><p><a href="${verificationUrl}">Enter verification code</a></p>` });
  if (!delivery.queued && !delivery.delivered && process.env.NODE_ENV !== 'test') console.error('[Auth] Verification email could not be delivered or queued');
  return { token, otp, delivery };
}

export async function verifyEmailOtp(email, otp) {
  await connectDB();
  const tokenDoc = await AuthToken.findOneAndUpdate({
    email, type: 'email_verification', usedAt: null, expiresAt: { $gt: new Date() },
    'metadata.otpExpiresAt': { $gt: new Date() }, 'metadata.otpAttempts': { $lt: 5 },
  }, { $inc: { 'metadata.otpAttempts': 1 } }, { new: true }).sort({ createdAt: -1 });
  if (!tokenDoc || !safeCompare(tokenDoc.metadata.otpHash, hashEmailOtp(email, otp))) {
    throw new ValidationError('Verification code is invalid, expired, or has too many attempts');
  }
  const user = await withTransaction(async (session) => {
    const claimed = await AuthToken.findOneAndUpdate({ _id: tokenDoc._id, usedAt: null, 'metadata.otpExpiresAt': { $gt: new Date() } }, { $set: { usedAt: new Date() } }, { new: true, session });
    if (!claimed) throw new ValidationError('Verification code is invalid or has already been used');
    const account = await User.findOneAndUpdate({ _id: claimed.userId, email, status: USER_STATUS.PENDING_VERIFICATION }, { $set: { status: USER_STATUS.ACTIVE, emailVerifiedAt: new Date() } }, { new: true, session });
    if (!account) throw new ValidationError('Verification code is invalid or has already been used');
    if (account.role === ROLES.COMPANY_ADMIN && account.companyId) {
      await Company.updateOne({ _id: account.companyId, status: 'inactive', onboardingVerificationPending: true }, { $set: { status: 'active', onboardingVerificationPending: false } }, { session });
      await Company.updateOne({ _id: account.companyId, onboardingVerificationPending: true }, { $set: { onboardingVerificationPending: false } }, { session });
    }
    if (account.role === ROLES.AFFILIATE) await Partnership.updateMany({ affiliateUserId: account._id, status: PARTNERSHIP_STATUS.PENDING_ACCEPTANCE, acceptedAt: { $ne: null } }, { $set: { status: PARTNERSHIP_STATUS.ACTIVE } }, { session });
    return account;
  });
  return { verified: true, email: user.email };
}

export async function resendEmailVerification(email) {
  await connectDB();
  const user = await User.findOne({ email, status: { $in: [USER_STATUS.PENDING_VERIFICATION, USER_STATUS.PENDING_INVITE] } }).lean();
  if (user?.status === USER_STATUS.PENDING_VERIFICATION) await issueEmailVerification(user);
  if (user?.status === USER_STATUS.PENDING_INVITE) {
    const existing = await AuthToken.findOne({ userId: user._id, type: { $in: ['company_admin_invite', 'affiliate_invite'] }, usedAt: null }).sort({ createdAt: -1 }).lean();
    if (existing) {
      await AuthToken.updateMany({ userId: user._id, type: existing.type, usedAt: null }, { $set: { usedAt: new Date() } });
      const { otpHash, otpAttempts, ...metadata } = existing.metadata || {};
      await issueAccountInvite({ user, type: existing.type, metadata, subject: 'Your GrowPartner account setup' });
    }
  }
  return { accepted: true };
}

export async function loginUser({ email, password, totpCode }, meta = {}) {
  await connectDB();
  const user = await User.findOne({ email }).select('+passwordHash +mfaSecretEncrypted');
  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw new ForbiddenError('Account temporarily locked due to multiple failed login attempts');
  }

  if (user.status === USER_STATUS.SUSPENDED) {
    throw new ForbiddenError('Your account has been suspended');
  }

  if (user.status === USER_STATUS.PENDING_INVITE || !user.passwordHash) {
    throw new ForbiddenError('Please accept your account invitation link to set your password first');
  }

  const valid = await verifyPassword(user.passwordHash, password);
  if (!valid) {
    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
    if (user.failedLoginAttempts >= 5) {
      user.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
    }
    await user.save();
    throw new UnauthorizedError('Invalid email or password');
  }

  if (user.status === USER_STATUS.PENDING_VERIFICATION || !user.emailVerifiedAt) {
    throw new ForbiddenError('Please verify your email before signing in');
  }

  if (user.mfaEnabled) {
    if (!totpCode) {
      return { mfaRequired: true };
    }
    const secret = decryptString(user.mfaSecretEncrypted);
    if (!verifyTotpCode(secret, totpCode)) {
      throw new UnauthorizedError('Invalid two-factor authentication code');
    }
  }

  let company = null;
  if (user.role === ROLES.COMPANY_ADMIN) {
    company = await Company.findById(user.companyId).lean();
    if (!company) {
      throw new ForbiddenError('No company found for this account');
    }
    if (company.status === 'suspended') {
      throw new ForbiddenError('Your company account is currently suspended');
    }
  }

  user.failedLoginAttempts = 0;
  user.lockedUntil = null;
  user.lastLoginAt = new Date();
  await user.save();

  const { rawToken, expiresAt } = await createSession({
    user,
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
    mfaVerified: user.mfaEnabled,
  });

  await recordAuditLog({
    actorUserId: user._id,
    actorRole: user.role,
    companyId: user.companyId || null,
    action: 'auth.login',
    resourceType: 'User',
    resourceId: user._id,
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });

  return {
    mfaRequired: false,
    rawToken,
    expiresAt,
    user: sanitizeUser(user, company),
  };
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
      resourceId: user._id,
    });
  }
}

export async function requestPasswordReset(email) {
  await connectDB();
  const user = await User.findOne({ email });
  if (!user) {
    return { sent: true };
  }

  const rawToken = generateToken(24);
  await AuthToken.create({
    tokenHash: sha256(rawToken),
    type: 'password_reset',
    userId: user._id,
    email: user.email,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
  });

  const appUrl = getPublicAppUrl();
  const resetUrl = `${appUrl}/reset-password?token=${rawToken}`;

  await enqueueEmailJob({
    to: user.email,
    subject: 'Reset your GrowPartner password',
    html: `<p>Click to reset your password: <a href="${resetUrl}">${resetUrl}</a></p>`,
    text: `Reset your password: ${resetUrl}`,
  });

  const payload = { sent: true };
  if (process.env.NODE_ENV === 'test') {
    payload.devResetToken = rawToken;
  }
  return payload;
}

export async function resetPassword({ token, password }) {
  await connectDB();
  const tokenHash = sha256(token);
  const tokenDoc = await AuthToken.findOne({
    tokenHash,
    type: 'password_reset',
    usedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (!tokenDoc) {
    throw new ValidationError('Password reset link is invalid or expired');
  }

  const user = await User.findById(tokenDoc.userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  user.passwordHash = await hashPassword(password);
  user.failedLoginAttempts = 0;
  user.lockedUntil = null;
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
    resourceId: user._id,
  });

  return { reset: true };
}

export async function acceptInvitation({ token, password, name, otp }) {
  await connectDB();
  if (!process.env.AUTH_SECRET) throw new Error('AUTH_SECRET is required for email OTP verification');
  const tokenHash = sha256(token);
  const attempt = await AuthToken.findOneAndUpdate({ tokenHash, type: { $in: ['company_admin_invite', 'affiliate_invite'] }, usedAt: null, expiresAt: { $gt: new Date() }, 'metadata.otpAttempts': { $lt: 5 } }, { $inc: { 'metadata.otpAttempts': 1 } }, { new: true });
  if (!attempt || !safeCompare(attempt.metadata?.otpHash, hashInviteOtp(tokenHash, otp))) throw new ValidationError('Invitation code is invalid, expired, or has too many attempts');
  const passwordHash = password ? await hashPassword(password) : null;
  const { user, inviteType } = await withTransaction(async (session) => {
    const invite = await AuthToken.findOneAndUpdate({
      tokenHash, type: { $in: ['company_admin_invite', 'affiliate_invite'] },
      usedAt: null, expiresAt: { $gt: new Date() },
    }, { $set: { usedAt: new Date() } }, { new: true, session });
    if (!invite) throw new ValidationError('Invitation link is invalid or expired');
    const account = await User.findOne({ _id: invite.userId, email: invite.email, status: USER_STATUS.PENDING_INVITE }).select('+passwordHash').session(session);
    if (!account) throw new ValidationError('Invitation is no longer available; request a verification code if needed');
    if (!account.passwordHash && !passwordHash) throw new ValidationError('Password is required to claim your account');
    if (passwordHash) account.passwordHash = passwordHash;
    if (name) account.name = name;
    account.status = USER_STATUS.ACTIVE;
    account.emailVerifiedAt = new Date();
    await account.save({ session });
    if (invite.type === 'affiliate_invite' && invite.metadata?.partnershipId) {
      await Partnership.updateOne({ _id: invite.metadata.partnershipId, affiliateUserId: account._id, status: PARTNERSHIP_STATUS.PENDING_ACCEPTANCE }, { $set: { acceptedAt: new Date(), status: PARTNERSHIP_STATUS.ACTIVE } }, { session });
    }
    if (account.role === ROLES.COMPANY_ADMIN && account.companyId) {
      await Company.updateOne({ _id: account.companyId, status: 'inactive', onboardingVerificationPending: true }, { $set: { status: 'active', onboardingVerificationPending: false } }, { session });
      await Company.updateOne({ _id: account.companyId, onboardingVerificationPending: true }, { $set: { onboardingVerificationPending: false } }, { session });
    }
    return { user: account, inviteType: invite.type };
  });
  await recordAuditLog({
    actorUserId: user._id,
    actorRole: user.role,
    companyId: user.companyId || null,
    action: 'auth.invite_accepted',
    resourceType: 'User',
    resourceId: user._id,
    details: { inviteType },
  });

  return {
    accepted: true,
    role: user.role,
    email: user.email,
  };
}

export async function setupMfa(userId) {
  await connectDB();
  const user = await User.findById(userId);
  if (!user) throw new NotFoundError('User not found');
  if (![ROLES.SUPER_ADMIN, ROLES.COMPANY_ADMIN].includes(user.role)) {
    throw new ForbiddenError('MFA is reserved for privileged admin roles');
  }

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
    throw new ValidationError('MFA setup has not been initiated');
  }
  const secret = decryptString(user.mfaSecretEncrypted);
  if (!verifyTotpCode(secret, code)) {
    throw new ValidationError('Invalid 6-digit authenticator code');
  }
  user.mfaEnabled = true;
  await user.save();
  return { mfaEnabled: true };
}

export async function disableMfa(userId, code) {
  await connectDB();
  const user = await User.findById(userId).select('+mfaSecretEncrypted');
  if (!user || !user.mfaEnabled) {
    throw new ValidationError('MFA is not currently enabled');
  }
  const secret = decryptString(user.mfaSecretEncrypted);
  if (!verifyTotpCode(secret, code)) {
    throw new ValidationError('Invalid 6-digit authenticator code');
  }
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
        defaultCurrency: company.settings?.defaultCurrency || 'INR',
      }
      : null,
    mfaEnabled: Boolean(user.mfaEnabled),
    avatarUrl: user.avatarUrl || '',
    lastLoginAt: user.lastLoginAt,
  };
}
