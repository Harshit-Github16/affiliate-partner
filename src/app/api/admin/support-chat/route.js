import { connectDB } from '@/lib/mongodb';
import { handleApiError, successResponse } from '@/lib/api-response';
import { ROLES } from '@/lib/constants';
import { requireAuth } from '@/middleware/auth';
import SupportConversation from '@/models/SupportConversation';

export async function GET(req) {
  try {
    await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    await connectDB();
    const items = await SupportConversation.find().select({ status: 1, messages: { $slice: -1 }, lastMessageAt: 1, createdAt: 1 }).sort({ lastMessageAt: -1 }).limit(100).lean();
    const response = successResponse({ items: items.map((item) => ({ _id: item._id, status: item.status, lastMessageAt: item.lastMessageAt, lastMessage: item.messages.at(-1)?.text || '' })) });
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error) { return handleApiError(error); }
}
