import { handleApiError, successResponse } from '@/lib/api-response';
import { SESSION_COOKIE_NAME } from '@/lib/constants';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { ValidationError } from '@/lib/errors';
import { buildSessionCookieOptions } from '@/lib/session';
import { requireAuth, verifySameOrigin } from '@/middleware/auth';
import {
  acceptInvitation,
  disableMfa,
  enableMfa,
  loginUser,
  logoutUser,
  registerAffiliate,
  resendEmailVerification,
  requestPasswordReset,
  resetPassword,
  sanitizeUser,
  setupMfa,
  verifyEmailOtp,
} from '@/services/auth.service';
import {
  acceptInviteSchema,
  forgotPasswordSchema,
  loginSchema,
  mfaVerifySchema,
  registerAffiliateSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '@/validators/auth.validator';

export async function handleRegister(req) {
  try {
    verifySameOrigin(req);
    const ip = getClientIp(req);
    await checkRateLimit({ key: `register:${ip}`, maxRequests: 15, windowSeconds: 300 });
    const body = await req.json();
    const parsed = registerAffiliateSchema.parse(body);
    const result = await registerAffiliate(parsed, {
      ipAddress: ip,
      userAgent: req.headers.get('user-agent') || '', });
    const res = successResponse(
      { user: result.user, emailDelivery: result.emailDelivery, ...(result.testInviteToken ? { testInviteToken: result.testInviteToken, testInviteOtp: result.testInviteOtp } : {}) }, 'Check your email to set a password and verify your account.',
      201
    );
    return res; } catch (error) {
    return handleApiError(error); }
}

export async function handleVerifyEmail(req) {
  try {
    verifySameOrigin(req);
    await checkRateLimit({ key: `verify-email:${getClientIp(req)}`, maxRequests: 20, windowSeconds: 300 });
    const body = await req.json();
    const parsed = verifyEmailSchema.parse(body);
    if (parsed.email) await checkRateLimit({ key: `verify-email-account:${parsed.email}`, maxRequests: 10, windowSeconds: 900 });
    if (parsed.token) throw new ValidationError('Enter the email verification code instead of using an older verification link');
    const result = await verifyEmailOtp(parsed.email, parsed.otp);
    return successResponse(result, 'Email verified successfully'); } catch (error) {
    return handleApiError(error); }
}

export async function handleResendVerification(req) {
  try {
    verifySameOrigin(req);
    await checkRateLimit({ key: `resend-verification:${getClientIp(req)}`, maxRequests: 5, windowSeconds: 900 });
    const { email } = forgotPasswordSchema.parse(await req.json());
    await checkRateLimit({ key: `resend-verification-account:${email}`, maxRequests: 5, windowSeconds: 900 });
    await resendEmailVerification(email);
    return successResponse({}, 'If verification is needed, instructions will be sent.');
  } catch (error) { return handleApiError(error); }
}

export async function handleLogin(req) {
  try {
    verifySameOrigin(req);
    const ip = getClientIp(req);
    await checkRateLimit({ key: `login:${ip}`, maxRequests: 20, windowSeconds: 60 });
    const body = await req.json();
    const parsed = loginSchema.parse(body);
    const result = await loginUser(parsed, {
      ipAddress: ip,
      userAgent: req.headers.get('user-agent') || '', });

    if (result.mfaRequired) {
      return successResponse({ mfaRequired: true }, 'Two-factor authentication code required'); }

    const res = successResponse({ user: result.user, mfaRequired: false }, 'Signed in successfully');
    res.cookies.set(
      SESSION_COOKIE_NAME,
      result.rawToken,
      buildSessionCookieOptions(result.expiresAt)
    );
    return res; } catch (error) {
    return handleApiError(error); }
}

export async function handleLogout(req) {
  try {
    const auth = await requireAuth(req, { allowSuspendedCompanyRead: true }).catch(() => null);
    const rawToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    await logoutUser(rawToken, auth?.user || null);
    const res = successResponse({ loggedOut: true }, 'Signed out successfully');
    res.cookies.set(SESSION_COOKIE_NAME, '', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      expires: new Date(0), });
    return res; } catch (error) {
    return handleApiError(error); }
}

export async function handleMe(req) {
  try {
    const { user, company } = await requireAuth(req, { allowSuspendedCompanyRead: true });
    return successResponse({ user: sanitizeUser(user, company) }, 'Authenticated user retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleForgotPassword(req) {
  try {
    verifySameOrigin(req);
    const ip = getClientIp(req);
    await checkRateLimit({ key: `forgot:${ip}`, maxRequests: 10, windowSeconds: 300 });
    const body = await req.json();
    const parsed = forgotPasswordSchema.parse(body);
    const result = await requestPasswordReset(parsed.email);
    return successResponse(result, 'If an account exists, a password reset link has been sent'); } catch (error) {
    return handleApiError(error); }
}

export async function handleResetPassword(req) {
  try {
    verifySameOrigin(req);
    const body = await req.json();
    const parsed = resetPasswordSchema.parse(body);
    const result = await resetPassword(parsed);
    return successResponse(result, 'Password has been reset successfully'); } catch (error) {
    return handleApiError(error); }
}

export async function handleAcceptInvite(req) {
  try {
    verifySameOrigin(req);
    await checkRateLimit({ key: `accept-invite:${getClientIp(req)}`, maxRequests: 20, windowSeconds: 900 });
    const body = await req.json();
    const parsed = acceptInviteSchema.parse(body);
    const result = await acceptInvitation(parsed);
    return successResponse(result, 'Invitation accepted successfully'); } catch (error) {
    return handleApiError(error); }
}

export async function handleMfaSetup(req) {
  try {
    const { user } = await requireAuth(req);
    const result = await setupMfa(user._id);
    return successResponse(result, 'MFA setup secret generated'); } catch (error) {
    return handleApiError(error); }
}

export async function handleMfaEnable(req) {
  try {
    const { user } = await requireAuth(req);
    const body = await req.json();
    const parsed = mfaVerifySchema.parse(body);
    const result = await enableMfa(user._id, parsed.code);
    return successResponse(result, 'Two-factor authentication enabled'); } catch (error) {
    return handleApiError(error); }
}

export async function handleMfaDisable(req) {
  try {
    const { user } = await requireAuth(req);
    const body = await req.json();
    const parsed = mfaVerifySchema.parse(body);
    const result = await disableMfa(user._id, parsed.code);
    return successResponse(result, 'Two-factor authentication disabled'); } catch (error) {
    return handleApiError(error); }
}
