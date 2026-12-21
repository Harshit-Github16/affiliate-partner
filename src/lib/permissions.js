import { ROLES } from './constants';
import { ForbiddenError } from './errors';

export function assertRole(user, allowedRoles = []) {
  if (!user || !allowedRoles.includes(user.role)) {
    throw new ForbiddenError('Access denied for your role'); }
}

export function assertCompanyAccess(user, targetCompanyId) {
  if (!user) {
    throw new ForbiddenError('Authentication required'); }
  if (user.role === ROLES.SUPER_ADMIN) {
    return; }
  if (user.role === ROLES.COMPANY_ADMIN) {
    if (!user.companyId || !targetCompanyId || String(user.companyId) !== String(targetCompanyId)) {
      throw new ForbiddenError('Cross-company data access is prohibited'); }
    return; }
  throw new ForbiddenError('Insufficient permissions for company resource');
}

export function assertAffiliateOwnership(user, ownerAffiliateUserId) {
  if (!user) {
    throw new ForbiddenError('Authentication required'); }
  if (user.role === ROLES.SUPER_ADMIN) {
    return; }
  if (user.role === ROLES.AFFILIATE && String(user._id) === String(ownerAffiliateUserId)) {
    return; }
  throw new ForbiddenError('Access denied to affiliate resource');
}

export function getRoleDashboardPath(role) {
  switch (role) {
    case ROLES.SUPER_ADMIN:
      return '/admin/dashboard';
    case ROLES.COMPANY_ADMIN:
      return '/company/dashboard';
    case ROLES.AFFILIATE:
      return '/affiliate/dashboard';
    default:
      return '/login'; }
}
