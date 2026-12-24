import { handleApiError, successResponse } from '@/lib/api-response';
import { ROLES } from '@/lib/constants';
import { NotFoundError } from '@/lib/errors';
import { getClientIp } from '@/lib/rate-limit';
import { requireAuth } from '@/middleware/auth';
import { parsePaginationParams } from '@/utils/pagination';
import {
  activateDirectAffiliate,
  createCompanyApiKey,
  createCompanyCommissionRule,
  createCompanyCoupon,
  directAddAffiliate,
  getCompanyAnalytics,
  getCompanyDashboard,
  listCompanyApiKeys,
  listCompanyApplications,
  listCompanyCommissions,
  listCompanyConversions,
  listCompanyCoupons,
  listCompanyCustomers,
  listCompanyIntegrationLogs,
  listCompanyPartnerships,
  listCompanyPayouts,
  reissueAffiliateInvite,
  reviewApplication,
  revokeCompanyApiKey,
  setupPartnershipConfig,
  updateCompanySettings,
} from '@/services/company.service';
import { approveCompanyCommission } from '@/services/commission.service';
import { transitionPayoutStatus } from '@/services/payout.service';
import { deleteCompanyPartnership } from '@/services/deletion.service';
import {
  directAddAffiliateSchema,
  reviewApplicationSchema,
  setupPartnershipSchema,
} from '@/validators/affiliate.validator';
import { updateCompanySettingsSchema } from '@/validators/company.validator';
import {
  createCommissionRuleSchema,
  createCouponSchema,
  updatePayoutStatusSchema,
} from '@/validators/finance.validator';
import Coupon from '@/models/Coupon';
import Partnership from '@/models/Partnership';

export async function handleCompanyDashboard(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const data = await getCompanyDashboard(user.companyId);
    return successResponse(data, 'Company dashboard loaded'); } catch (error) {
    return handleApiError(error); }
}

export async function handleListCompanyAffiliates(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const params = parsePaginationParams(new URL(req.url).searchParams);
    const data = await listCompanyPartnerships(user.companyId, params);
    return successResponse(data, 'Company affiliates retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleDirectAddAffiliate(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const body = await req.json();
    const parsed = directAddAffiliateSchema.parse(body);
    const data = await directAddAffiliate({
      companyId: user.companyId,
      input: parsed,
      actor: user,
      meta: { ipAddress: getClientIp(req), userAgent: req.headers.get('user-agent') || '' }, });
    return successResponse(data, 'Affiliate added to company', 201); } catch (error) {
    return handleApiError(error); }
}

export async function handleSetupPartnership(req, partnershipId) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const body = await req.json();
    if (body.action === 'reissue_invite') {
      const result = await reissueAffiliateInvite({
        companyId: user.companyId,
        partnershipId, });
      return successResponse(result, result.claimRequired ? 'Claim link ready' : result.message); }
    if (body.action === 'activate_direct') {
      const result = await activateDirectAffiliate({
        companyId: user.companyId,
        partnershipId,
        password: body.password, });
      return successResponse(result, 'Partnership updated; unverified accounts must verify their email'); }
    if (body.status && ['active', 'paused', 'terminated'].includes(body.status) && !body.promoCode) {
      const partnership = await Partnership.findOneAndUpdate(
        { _id: partnershipId, companyId: user.companyId },
        { $set: { status: body.status } },
        { new: true }
      );
      if (!partnership) throw new NotFoundError('Partnership not found');
      return successResponse({ partnership }, 'Partnership status updated'); }
    const parsed = setupPartnershipSchema.parse(body);
    const data = await setupPartnershipConfig({
      companyId: user.companyId,
      partnershipId,
      input: parsed,
      actor: user, });
    return successResponse(data, 'Partnership configured and activated'); } catch (error) {
    return handleApiError(error); }
}

export async function handleDeletePartnership(req, partnershipId) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    await deleteCompanyPartnership(user.companyId, partnershipId);
    return successResponse({}, 'Affiliate partnership deleted');
  } catch (error) { return handleApiError(error); }
}

export async function handleListCompanyApplications(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const params = parsePaginationParams(new URL(req.url).searchParams);
    const data = await listCompanyApplications(user.companyId, params);
    return successResponse(data, 'Applications retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleReviewApplication(req, applicationId) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const body = await req.json();
    const parsed = reviewApplicationSchema.parse(body);
    const data = await reviewApplication({
      companyId: user.companyId,
      applicationId,
      input: parsed,
      actor: user,
      meta: { ipAddress: getClientIp(req), userAgent: req.headers.get('user-agent') || '' }, });
    return successResponse(data, `Application ${parsed.action}d`); } catch (error) {
    return handleApiError(error); }
}

export async function handleListCompanyCustomers(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const params = parsePaginationParams(new URL(req.url).searchParams);
    const data = await listCompanyCustomers(user.companyId, params);
    return successResponse(data, 'Customers retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleListCompanyConversions(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const params = parsePaginationParams(new URL(req.url).searchParams);
    const data = await listCompanyConversions(user.companyId, params);
    return successResponse(data, 'Conversions retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleListCompanyCommissions(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const params = parsePaginationParams(new URL(req.url).searchParams);
    const data = await listCompanyCommissions(user.companyId, params);
    return successResponse(data, 'Commissions retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleApproveCompanyCommission(req, ledgerId) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const body = await req.json();
    const entry = await approveCompanyCommission({ companyId: user.companyId, ledgerId, actor: user, evidence: body.evidence, meta: { ipAddress: getClientIp(req), userAgent: req.headers.get('user-agent') || '' } });
    return successResponse({ id: entry._id, status: entry.status }, 'Commission approved; payment is pending');
  } catch (error) { return handleApiError(error); }
}

export async function handleCreateCommissionRule(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const body = await req.json();
    const parsed = createCommissionRuleSchema.parse(body);
    const rule = await createCompanyCommissionRule(user.companyId, parsed, user);
    return successResponse({ rule }, 'Commission rule created', 201); } catch (error) {
    return handleApiError(error); }
}

export async function handleListCompanyCoupons(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const params = parsePaginationParams(new URL(req.url).searchParams);
    const data = await listCompanyCoupons(user.companyId, params);
    return successResponse(data, 'Coupons retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleCreateCompanyCoupon(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const body = await req.json();
    const parsed = createCouponSchema.parse(body);
    const coupon = await createCompanyCoupon(user.companyId, parsed, user);
    return successResponse({ coupon }, 'Coupon created', 201); } catch (error) {
    return handleApiError(error); }
}

export async function handleUpdateCompanyCoupon(req, couponId) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const body = await req.json();
    const coupon = await Coupon.findOneAndUpdate(
      { _id: couponId, companyId: user.companyId },
      { $set: { isActive: Boolean(body.isActive) } },
      { new: true }
    );
    if (!coupon) throw new NotFoundError('Coupon not found');
    return successResponse({ coupon }, 'Coupon updated'); } catch (error) {
    return handleApiError(error); }
}

export async function handleListCompanyApiKeys(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const items = await listCompanyApiKeys(user.companyId);
    return successResponse({ items }, 'API keys retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleCreateCompanyApiKey(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const body = await req.json().catch(() => ({}));
    const result = await createCompanyApiKey(user.companyId, body.name, user);
    return successResponse(result, 'API key generated', 201); } catch (error) {
    return handleApiError(error); }
}

export async function handleRevokeCompanyApiKey(req, keyId) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const key = await revokeCompanyApiKey(user.companyId, keyId);
    return successResponse({ key }, 'API key revoked'); } catch (error) {
    return handleApiError(error); }
}

export async function handleListCompanyIntegrationLogs(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const params = parsePaginationParams(new URL(req.url).searchParams);
    const data = await listCompanyIntegrationLogs(user.companyId, params);
    return successResponse(data, 'Integration logs retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleGetCompanySettings(req) {
  try {
    const { company } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    return successResponse({ company }, 'Company settings retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleUpdateCompanySettings(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const body = await req.json();
    const parsed = updateCompanySettingsSchema.parse(body);
    const company = await updateCompanySettings(user.companyId, parsed, user);
    return successResponse({ company }, 'Company settings updated'); } catch (error) {
    return handleApiError(error); }
}

export async function handleGetCompanyAnalytics(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const data = await getCompanyAnalytics(user.companyId);
    return successResponse(data, 'Company analytics loaded'); } catch (error) {
    return handleApiError(error); }
}

export async function handleListCompanyPayouts(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const params = parsePaginationParams(new URL(req.url).searchParams);
    const data = await listCompanyPayouts(user.companyId, params);
    return successResponse(data, 'Company payouts retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleUpdateCompanyPayout(req, payoutId) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.COMPANY_ADMIN] });
    const body = await req.json();
    const parsed = updatePayoutStatusSchema.parse(body);
    const data = await transitionPayoutStatus({
      payoutRequestId: payoutId,
      input: parsed,
      actor: user,
      meta: { ipAddress: getClientIp(req), userAgent: req.headers.get('user-agent') || '' }, });
    return successResponse(data, 'Payout updated'); } catch (error) {
    return handleApiError(error); }
}
