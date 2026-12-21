import { connectDB } from '@/lib/mongodb';
import { getRequestSessionToken, getSessionByRawToken } from '@/lib/session';
import { assertRole } from '@/lib/permissions';
import { COMPANY_STATUS, ROLES, USER_STATUS } from '@/lib/constants';
import { ForbiddenError, UnauthorizedError } from '@/lib/errors';
import User from '@/models/User';
import Company from '@/models/Company';

export function verifySameOrigin(req) {
  const method = req.method?.toUpperCase() || 'GET';
  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) return;

  const origin = req.headers.get('origin');
  if (!origin) return;

  const host = req.headers.get('host');
  if (!host) return;

  try {
    const originHost = new URL(origin).host;
    if (originHost !== host) {
      throw new ForbiddenError('Cross-origin state-changing request blocked'); } } catch (err) {
    if (err instanceof ForbiddenError) throw err;
    throw new ForbiddenError('Invalid request origin'); }
}

export async function requireAuth(req, options = {}) {
  const { roles = null, allowSuspendedCompanyRead = false } = options;
  verifySameOrigin(req);

  const rawToken = await getRequestSessionToken(req);
  if (!rawToken) {
    throw new UnauthorizedError('Authentication required'); }

  const session = await getSessionByRawToken(rawToken);
  if (!session) {
    throw new UnauthorizedError('Session expired or invalid'); }

  await connectDB();
  const user = await User.findById(session.userId).lean();
  if (!user) {
    throw new UnauthorizedError('Account not found'); }

  if (user.status === USER_STATUS.SUSPENDED) {
    throw new ForbiddenError('Your account has been suspended'); }

  if (user.status !== USER_STATUS.ACTIVE) {
    throw new ForbiddenError('Your account is not active yet. Please verify your email or complete setup.'); }

  if (roles && roles.length > 0) {
    assertRole(user, roles); }

  let company = null;
  if (user.role === ROLES.COMPANY_ADMIN) {
    if (!user.companyId) {
      throw new ForbiddenError('No company associated with this Company Admin account'); }
    company = await Company.findById(user.companyId).lean();
    if (!company) {
      throw new ForbiddenError('Associated company not found'); }
    if (company.status === COMPANY_STATUS.SUSPENDED && !allowSuspendedCompanyRead) {
      throw new ForbiddenError('Company account is currently suspended'); }
    if (company.status === COMPANY_STATUS.INACTIVE && req.method !== 'GET') {
      throw new ForbiddenError('Company account is inactive'); } }

  return { user, session, company, rawToken };
}
