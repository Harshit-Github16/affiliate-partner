import { handleApiError, successResponse } from '@/lib/api-response';
import { ROLES } from '@/lib/constants';
import { connectDB } from '@/lib/mongodb';
import { requireAuth } from '@/middleware/auth';
import { CompanyRegistrationRequest } from '@/models';
import { buildPaginationMeta, escapeRegex, parsePaginationParams } from '@/utils/pagination';

export const runtime = 'nodejs';

export async function GET(req) {
  try {
    await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    const url = new URL(req.url);
    const params = parsePaginationParams(url.searchParams);
    const filter = { status: { $ne: 'pending_verification' } };

    if (params.status && params.status !== 'pending_verification') filter.status = params.status;
    if (url.searchParams.get('setupPending') === 'true') {
      filter.status = 'approved';
      filter.setupCompanyId = null;
    }
    if (params.search) {
      const regex = new RegExp(escapeRegex(params.search), 'i');
      filter.$or = [
        { companyName: regex },
        { businessEmail: regex },
        { contactPerson: regex },
        { category: regex },
      ];
    }

    await connectDB();
    if (url.searchParams.get('setupPending') === 'true') {
      // Older requests may have been provisioned manually, before request linking existed.
      // Hide only an exact company-name, website and business-email match; do not
      // mutate or automatically link records based on a potentially ambiguous match.
      const [result] = await CompanyRegistrationRequest.aggregate([
        { $match: filter },
        { $lookup: {
          from: 'companies',
          let: { requestName: '$companyName', requestWebsite: '$website', requestEmail: '$businessEmail' },
          pipeline: [{ $match: { $expr: { $and: [
            { $eq: [{ $toLower: '$name' }, { $toLower: '$$requestName' }] },
            { $eq: [{ $toLower: '$website' }, { $toLower: '$$requestWebsite' }] },
            { $eq: [{ $toLower: '$businessEmail' }, { $toLower: '$$requestEmail' }] },
          ] } } }, { $limit: 1 }],
          as: 'existingCompany',
        } },
        { $match: { existingCompany: { $size: 0 } } },
        { $sort: { createdAt: -1, _id: -1 } },
        { $facet: { items: [{ $skip: params.skip }, { $limit: params.limit }, { $project: { existingCompany: 0 } }], count: [{ $count: 'total' }] } },
      ]);
      return successResponse({ items: result.items, pagination: buildPaginationMeta({ total: result.count[0]?.total || 0, page: params.page, limit: params.limit }) });
    }
    const [items, total] = await Promise.all([
      CompanyRegistrationRequest.find(filter)
        .populate('reviewedBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(params.skip)
        .limit(params.limit)
        .lean(),
      CompanyRegistrationRequest.countDocuments(filter),
    ]);

    return successResponse({
      items,
      pagination: buildPaginationMeta({ total, page: params.page, limit: params.limit }),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
