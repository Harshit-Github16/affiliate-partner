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
    const filter = {};

    if (params.status) filter.status = params.status;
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
