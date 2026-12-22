import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { handleApiError, successResponse } from '@/lib/api-response';
import { ROLES } from '@/lib/constants';
import { requireAuth } from '@/middleware/auth';
import DemoRequest from '@/models/DemoRequest';
import { buildPaginationMeta, parsePaginationParams } from '@/utils/pagination';

export async function GET(req) {
  try {
    await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    const { page, limit, skip } = parsePaginationParams(new URL(req.url).searchParams);
    await connectDB();
    const [items, total] = await Promise.all([DemoRequest.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), DemoRequest.countDocuments()]);
    return successResponse({ items, pagination: buildPaginationMeta({ total, page, limit }) });
  } catch (error) { return handleApiError(error); }
}

export async function PATCH(req) {
  try {
    await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    const { id, status } = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i), status: z.enum(['new', 'contacted', 'resolved']) }).parse(await req.json());
    await connectDB();
    const request = await DemoRequest.findByIdAndUpdate(id, { status }, { new: true, runValidators: true }).lean();
    if (!request) return Response.json({ success: false, message: 'Demo request not found' }, { status: 404 });
    return successResponse({ request }, 'Demo request updated');
  } catch (error) { return handleApiError(error); }
}
