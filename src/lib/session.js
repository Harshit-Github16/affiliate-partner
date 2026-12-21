import { cookies } from 'next/headers';
import { SESSION_COOKIE_NAME, SESSION_TTL_SECONDS } from './constants';
import { generateToken, sha256 } from './crypto';
import { connectDB } from './mongodb';
import { redisDel, redisGet, redisSet } from './redis';
import Session from '@/models/Session';

export function buildSessionCookieOptions(expiresAt) {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt, };
}

export async function createSession({
  user,
  ipAddress = '',
  userAgent = '',
  mfaVerified = false,
}) {
  await connectDB();
  const rawToken = generateToken(32);
  const tokenHash = sha256(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  const sessionDoc = await Session.create({
    tokenHash,
    userId: user._id,
    role: user.role,
    companyId: user.companyId || null,
    ipAddress,
    userAgent,
    mfaVerified,
    expiresAt, });

  await redisSet( `sess:${tokenHash}`,
    JSON.stringify({
      sessionId: String(sessionDoc._id),
      userId: String(user._id),
      role: user.role,
      companyId: user.companyId ? String(user.companyId) : null,
      mfaVerified, }),
    SESSION_TTL_SECONDS
  );

  return { rawToken, expiresAt, sessionDoc };
}

export async function getSessionByRawToken(rawToken) {
  if (!rawToken) return null;
  const tokenHash = sha256(rawToken);

  const cached = await redisGet(`sess:${tokenHash}`);
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      return { ...parsed, tokenHash };
    } catch {
      // fall through to DB
    }
  }

  await connectDB();
  const sessionDoc = await Session.findOne({
    tokenHash,
    revokedAt: null,
    expiresAt: { $gt: new Date() }, }).lean();

  if (!sessionDoc) return null;

  const ttlLeft = Math.max(60, Math.floor((new Date(sessionDoc.expiresAt).getTime() - Date.now()) / 1000));
  const payload = {
    sessionId: String(sessionDoc._id),
    userId: String(sessionDoc.userId),
    role: sessionDoc.role,
    companyId: sessionDoc.companyId ? String(sessionDoc.companyId) : null,
    mfaVerified: Boolean(sessionDoc.mfaVerified), };

  await redisSet(`sess:${tokenHash}`, JSON.stringify(payload), ttlLeft);
  return { ...payload, tokenHash };
}

export async function getRequestSessionToken(req = null) {
  if (req && req.cookies) {
    const cookieVal = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (cookieVal) return cookieVal; }
  try {
    const cookieStore = await cookies();
    return cookieStore.get(SESSION_COOKIE_NAME)?.value || null; } catch {
    return null; }
}

export async function revokeSession(rawToken) {
  if (!rawToken) return;
  const tokenHash = sha256(rawToken);
  await redisDel(`sess:${tokenHash}`);
  await connectDB();
  await Session.updateOne({ tokenHash }, { $set: { revokedAt: new Date() } });
}

export async function revokeAllUserSessions(userId) {
  await connectDB();
  const activeSessions = await Session.find({ userId, revokedAt: null }).select('tokenHash').lean();
  await Promise.all(activeSessions.map((s) => redisDel(`sess:${s.tokenHash}`)));
  await Session.updateMany({ userId, revokedAt: null }, { $set: { revokedAt: new Date() } });
}
