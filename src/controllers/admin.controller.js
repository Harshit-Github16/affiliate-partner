import { handleApiError, successResponse } from '@/lib/api-response';
import { ROLES } from '@/lib/constants';
import { getClientIp } from '@/lib/rate-limit';
import { connectDB } from '@/lib/mongodb';
import { requireAuth } from '@/middleware/auth';
import { buildPaginationMeta, escapeRegex, parsePaginationParams } from '@/utils/pagination';
import {
  createCompanyWithAdmin,
  getAffiliateDetailsAdmin,
  getCompanyDetailsAdmin,
  getSuperAdminDashboard,
  listAffiliatesAdmin,
  listCompaniesAdmin,
  resetCompanyAdminAccess,
  updateAffiliateStatusAdmin,
  updateCompanyAdmin,
} from '@/services/admin.service';
import { transitionPayoutStatus } from '@/services/payout.service';
import { deleteCompany } from '@/services/deletion.service';
import { createCompanySchema, updateCompanySchema } from '@/validators/company.validator';
import { updatePayoutStatusSchema } from '@/validators/finance.validator';
import {
  ApiKey,
  AuditLog,
  CommissionLedger,
  Company,
  Conversion,
  IntegrationLog,
  PayoutRequest,
  User,
} from '@/models';

export async function handleAdminDashboard(req) {
  try {
    await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    const data = await getSuperAdminDashboard();
    return successResponse(data, 'Super Admin dashboard loaded'); } catch (error) {
    return handleApiError(error); }
}

export async function handleListCompanies(req) {
  try {
    await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    const params = parsePaginationParams(new URL(req.url).searchParams);
    const data = await listCompaniesAdmin(params);
    return successResponse(data, 'Companies retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleCreateCompany(req) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    const body = await req.json();
    const parsed = createCompanySchema.parse(body);
    const result = await createCompanyWithAdmin(parsed, user, {
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent') || '', });
    return successResponse(result, 'Company created successfully', 201); } catch (error) {
    return handleApiError(error); }
}

export async function handleGetCompanyDetails(req, companyId) {
  try {
    await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    const data = await getCompanyDetailsAdmin(companyId);
    return successResponse(data, 'Company details loaded'); } catch (error) {
    return handleApiError(error); }
}

export async function handleDeleteCompany(req, companyId) {
  try {
    await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    await deleteCompany(companyId);
    return successResponse({}, 'Company deleted');
  } catch (error) { return handleApiError(error); }
}

export async function handleUpdateCompany(req, companyId) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    const body = await req.json();
    const parsed = updateCompanySchema.parse(body);
    const company = await updateCompanyAdmin(companyId, parsed, user, {
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent') || '', });
    return successResponse({ company }, 'Company updated successfully'); } catch (error) {
    return handleApiError(error); }
}

export async function handleResetCompanyAdmin(req, companyId) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    const body = await req.json();
    const data = await resetCompanyAdminAccess(companyId, body.adminUserId, user, {
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent') || '', });
    return successResponse(data, 'Company Admin access reset initiated'); } catch (error) {
    return handleApiError(error); }
}

export async function handleListAdminAffiliates(req) {
  try {
    await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    const url = new URL(req.url);
    const params = parsePaginationParams(url.searchParams);
    params.affiliateType = url.searchParams.get('affiliateType') || '';
    const data = await listAffiliatesAdmin(params);
    return successResponse(data, 'Affiliates retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleGetAdminAffiliate(req, affiliateId) {
  try {
    await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    const data = await getAffiliateDetailsAdmin(affiliateId);
    return successResponse(data, 'Affiliate details retrieved'); } catch (error) {
    return handleApiError(error); }
}

export async function handleUpdateAdminAffiliate(req, affiliateId) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    const body = await req.json();
    const updated = await updateAffiliateStatusAdmin(affiliateId, body, user, {
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent') || '', });
    return successResponse({ affiliate: updated }, 'Affiliate status updated'); } catch (error) {
    return handleApiError(error); }
}

export async function handleListAdminUsers(req) {
  try {
    await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    await connectDB();
    const url = new URL(req.url);
    const { page, limit, skip, search, status } = parsePaginationParams(url.searchParams);
    const role = url.searchParams.get('role') || '';
    const filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: regex }, { email: regex }]; }
    const [items, total] = await Promise.all([
      User.find(filter).populate('companyId', 'name slug').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);
    return successResponse({ items, pagination: buildPaginationMeta({ total, page, limit }) }, 'Users loaded'); } catch (error) {
    return handleApiError(error); }
}

export async function handleListAdminConversions(req) {
  try {
    await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    await connectDB();
    const url = new URL(req.url);
    const { page, limit, skip, search, status } = parsePaginationParams(url.searchParams);
    const filter = {};
    if (status) filter.eventType = status;
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ eventId: regex }, { referralCode: regex }, { externalCustomerId: regex }]; }
    const [items, total] = await Promise.all([
      Conversion.find(filter)
        .populate('companyId', 'name')
        .populate('affiliateUserId', 'name email')
        .sort({ occurredAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Conversion.countDocuments(filter),
    ]);
    return successResponse({ items, pagination: buildPaginationMeta({ total, page, limit }) }, 'Conversions loaded'); } catch (error) {
    return handleApiError(error); }
}

export async function handleListAdminCommissions(req) {
  try {
    await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    await connectDB();
    const url = new URL(req.url);
    const { page, limit, skip, status } = parsePaginationParams(url.searchParams);
    const filter = {};
    if (status) filter.status = status;
    const [items, total, summaryAgg] = await Promise.all([
      CommissionLedger.find(filter)
        .populate('companyId', 'name')
        .populate('affiliateUserId', 'name email')
        .populate('conversionId', 'eventId eventType amountMinor')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      CommissionLedger.countDocuments(filter),
      CommissionLedger.aggregate([
        { $group: { _id: '$status', totalMinor: { $sum: '$amountMinor' }, count: { $sum: 1 } } },
      ]),
    ]);
    return successResponse(
      {
        items,
        summary: Object.fromEntries(summaryAgg.map((s) => [s._id, { totalMinor: s.totalMinor, count: s.count }])),
        pagination: buildPaginationMeta({ total, page, limit }), }, 'Commissions loaded'
    ); } catch (error) {
    return handleApiError(error); }
}

export async function handleListAdminPayouts(req) {
  try {
    await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    await connectDB();
    const url = new URL(req.url);
    const { page, limit, skip, status } = parsePaginationParams(url.searchParams);
    const filter = {};
    if (status) filter.status = status;
    const [items, total] = await Promise.all([
      PayoutRequest.find(filter)
        .populate('companyId', 'name')
        .populate('affiliateUserId', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      PayoutRequest.countDocuments(filter),
    ]);
    return successResponse({ items, pagination: buildPaginationMeta({ total, page, limit }) }, 'Payouts loaded'); } catch (error) {
    return handleApiError(error); }
}

export async function handleUpdateAdminPayout(req, payoutId) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    const body = await req.json();
    const parsed = updatePayoutStatusSchema.parse(body);
    const result = await transitionPayoutStatus({
      payoutRequestId: payoutId,
      input: parsed,
      actor: user,
      meta: { ipAddress: getClientIp(req), userAgent: req.headers.get('user-agent') || '' }, });
    return successResponse(result, 'Payout status updated'); } catch (error) {
    return handleApiError(error); }
}

export async function handleListAdminAuditLogs(req) {
  try {
    await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    await connectDB();
    const { page, limit, skip, search } = parsePaginationParams(new URL(req.url).searchParams);
    const filter = {};
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ action: regex }, { resourceType: regex }]; }
    const [items, total] = await Promise.all([
      AuditLog.find(filter)
        .populate('actorUserId', 'name email role')
        .populate('companyId', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      AuditLog.countDocuments(filter),
    ]);
    return successResponse({ items, pagination: buildPaginationMeta({ total, page, limit }) }, 'Audit logs loaded'); } catch (error) {
    return handleApiError(error); }
}

export async function handleListAdminIntegrations(req) {
  try {
    await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    await connectDB();
    const { page, limit, skip } = parsePaginationParams(new URL(req.url).searchParams);
    const [logs, total, activeKeysCount] = await Promise.all([
      IntegrationLog.find().populate('companyId', 'name').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      IntegrationLog.countDocuments(),
      ApiKey.countDocuments({ isActive: true }),
    ]);
    return successResponse(
      { items: logs, activeKeysCount, pagination: buildPaginationMeta({ total, page, limit }) }, 'Integration overview loaded'
    ); } catch (error) {
    return handleApiError(error); }
}

export async function handleAdminReports(req) {
  try {
    await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    await connectDB();
    const [byCompany, byCategory] = await Promise.all([
      Conversion.aggregate([
        { $match: { paymentStatus: 'paid' } },
        {
          $group: {
            _id: '$companyId',
            conversions: { $sum: 1 },
            revenueMinor: { $sum: '$amountMinor' }, }, },
        { $sort: { revenueMinor: -1 } },
        { $limit: 15 },
        { $lookup: { from: 'companies', localField: '_id', foreignField: '_id', as: 'company' } },
        { $unwind: '$company' },
      ]),
      Company.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);
    return successResponse(
      {
        companyPerformance: byCompany.map((r) => ({
          companyId: String(r._id),
          companyName: r.company.name,
          conversions: r.conversions,
          revenueMinor: r.revenueMinor, })),
        companiesByCategory: byCategory.map((c) => ({ category: c._id, count: c.count })), }, 'Platform reports loaded'
    ); } catch (error) {
    return handleApiError(error); }
}
