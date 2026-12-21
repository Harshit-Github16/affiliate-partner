import { handleApiError, successResponse } from '@/lib/api-response';
import { ROLES } from '@/lib/constants';
import { requireAuth } from '@/middleware/auth';
import { parsePaginationParams } from '@/utils/pagination';
import {
  acceptDirectPartnershipInvite,
  applyToCompany,
  exploreCompaniesForAffiliate,
  getAffiliateDashboard,
  getAffiliateProfileData,
  listAffiliateApplications,
  listAffiliateConversions,
  listAffiliateCustomers,
  listAffiliateEarnings,
  listAffiliatePartnerships,
  listAffiliatePayouts,
  updateAffiliateProfileData,
} from '@/services/affiliate.service';
import {
  requestAffiliatePayout,
  updateAffiliatePayoutDetails,
} from '@/services/payout.service';
import {
  applyToCompanySchema,
  updateAffiliatePayoutDetailsSchema,
  updateAffiliateProfileSchema,
} from '@/validators/affiliate.validator';
import { requestPayoutSchema } from '@/validators/finance.validator';

export async function handleAffiliateDashboard(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.AFFILIATE] });
    const data = await getAffiliateDashboard(user._id);
    return successResponse(data, 'Affiliate dashboard loaded'); } catch (error) {
    return handleApiError(error); }
}

export async function handleExploreCompanies(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.AFFILIATE] });
    const url = new URL(req.url);
    const params = parsePaginationParams(url.searchParams);
    params.category = url.searchParams.get('category') || '';
    const data = await exploreCompaniesForAffiliate(user._id, params);
    return successResponse(data, 'Companies retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleListAffiliateApplications(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.AFFILIATE] });
    const params = parsePaginationParams(new URL(req.url).searchParams);
    const data = await listAffiliateApplications(user._id, params);
    return successResponse(data, 'Applications retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleApplyToCompany(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.AFFILIATE] });
    const body = await req.json();
    const parsed = applyToCompanySchema.parse(body);
    const application = await applyToCompany({ affiliateUserId: user._id, input: parsed });
    return successResponse({ application }, 'Application submitted successfully', 201); } catch (error) {
    return handleApiError(error); }
}

export async function handleListAffiliatePartnerships(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.AFFILIATE] });
    const params = parsePaginationParams(new URL(req.url).searchParams);
    const data = await listAffiliatePartnerships(user._id, params);
    return successResponse(data, 'Partnerships retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleAcceptPartnershipInvite(req, partnershipId) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.AFFILIATE] });
    const partnership = await acceptDirectPartnershipInvite(user._id, partnershipId);
    return successResponse({ partnership }, 'Partnership invitation accepted'); } catch (error) {
    return handleApiError(error); }
}

export async function handleListAffiliateCustomers(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.AFFILIATE] });
    const params = parsePaginationParams(new URL(req.url).searchParams);
    const data = await listAffiliateCustomers(user._id, params);
    return successResponse(data, 'Referred customers retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleListAffiliateConversions(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.AFFILIATE] });
    const params = parsePaginationParams(new URL(req.url).searchParams);
    const data = await listAffiliateConversions(user._id, params);
    return successResponse(data, 'Conversions retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleListAffiliateEarnings(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.AFFILIATE] });
    const params = parsePaginationParams(new URL(req.url).searchParams);
    const data = await listAffiliateEarnings(user._id, params);
    return successResponse(data, 'Earnings retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleListAffiliatePayouts(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.AFFILIATE] });
    const params = parsePaginationParams(new URL(req.url).searchParams);
    const data = await listAffiliatePayouts(user._id, params);
    return successResponse(data, 'Payouts retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleRequestAffiliatePayout(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.AFFILIATE] });
    const body = await req.json();
    const parsed = requestPayoutSchema.parse(body);
    const payout = await requestAffiliatePayout({
      affiliateUserId: user._id,
      companyId: parsed.companyId,
      amountMinor: parsed.amountMinor,
      notes: parsed.notes,
      idempotencyKey: parsed.idempotencyKey, });
    return successResponse({ payout }, 'Payout request submitted', 201); } catch (error) {
    return handleApiError(error); }
}

export async function handleGetAffiliateProfile(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.AFFILIATE] });
    const data = await getAffiliateProfileData(user._id);
    return successResponse(data, 'Profile loaded'); } catch (error) {
    return handleApiError(error); }
}

export async function handleUpdateAffiliateProfile(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.AFFILIATE] });
    const body = await req.json();
    const parsed = updateAffiliateProfileSchema.parse(body);
    const data = await updateAffiliateProfileData(user._id, parsed);
    return successResponse(data, 'Profile updated'); } catch (error) {
    return handleApiError(error); }
}

export async function handleUpdateAffiliatePayoutDetails(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.AFFILIATE] });
    const body = await req.json();
    const parsed = updateAffiliatePayoutDetailsSchema.parse(body);
    const masked = await updateAffiliatePayoutDetails(user._id, parsed);
    return successResponse({ payoutDetailsMasked: masked }, 'Payout details securely saved'); } catch (error) {
    return handleApiError(error); }
}
