import { handleApiError, successResponse } from '@/lib/api-response';
import { connectDB } from '@/lib/mongodb';
import { requireAuth } from '@/middleware/auth';
import Notification from '@/models/Notification';

export const runtime = 'nodejs';

export async function GET(req) {
  try {
    const { user } = await requireAuth(req, { allowSuspendedCompanyRead: true });
    await connectDB();
    const [items, unreadCount] = await Promise.all([
      Notification.find({ userId: user._id }).sort({ createdAt: -1 }).limit(50).lean(),
      Notification.countDocuments({ userId: user._id, isRead: false }),
    ]);
    return successResponse({ items, unreadCount }, 'Notifications loaded'); } catch (error) {
    return handleApiError(error); }
}

export async function PATCH(req) {
  try {
    const { user } = await requireAuth(req, { allowSuspendedCompanyRead: true });
    await connectDB();
    const body = await req.json().catch(() => ({}));
    if (body.id) {
      await Notification.updateOne(
        { _id: body.id, userId: user._id },
        { $set: { isRead: true, readAt: new Date() } }
      ); } else {
      await Notification.updateMany(
        { userId: user._id, isRead: false },
        { $set: { isRead: true, readAt: new Date() } }
      ); }
    return successResponse({ updated: true }, 'Notifications marked as read'); } catch (error) {
    return handleApiError(error); }
}
