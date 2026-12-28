import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { handleApiError, successResponse } from '@/lib/api-response';
import { ROLES } from '@/lib/constants';
import { requireAuth } from '@/middleware/auth';
import SupportConversation from '@/models/SupportConversation';
import { enqueueEmailJob } from '@/jobs/queues';
import { getPublicAppUrl } from '@/lib/app-url';

export async function GET(req, { params }) {
  try {
    await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    const { id } = await params;
    await connectDB();
    const conversation = await SupportConversation.findById(id).lean();
    if (!conversation) return Response.json({ success: false, message: 'Conversation not found' }, { status: 404 });
    const response = successResponse({ conversation });
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error) { return handleApiError(error); }
}

export async function POST(req, { params }) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    const { text } = z.object({ text: z.string().trim().min(1).max(2000) }).parse(await req.json());
    const { id } = await params;
    await connectDB();
    const conversation = await SupportConversation.findOneAndUpdate({ _id: id, status: 'open', 'messages.99': { $exists: false } }, { $push: { messages: { sender: 'admin', text, actorId: user._id } }, $set: { lastMessageAt: new Date() } }, { new: true }).select('+notificationEmail').lean();
    if (!conversation) return Response.json({ success: false, message: 'Conversation not found, closed, or full.' }, { status: 409 });
    let emailNotice = 'not_requested';
    if (conversation.notificationEmail) {
      try {
        const url = getPublicAppUrl();
        const delivery = await enqueueEmailJob({ to: conversation.notificationEmail, subject: 'GrowPartner support replied', text: `Our support team replied to your message. Open ${url} in the same browser and open support chat to view the reply.`, html: `<p>Our support team replied to your message.</p><p>Open GrowPartner in the same browser and open support chat to view the reply.</p>` });
        emailNotice = delivery.delivered ? 'sent' : delivery.queued ? 'queued' : 'unavailable';
      } catch (error) { console.error('[Support] Email notification failed', error?.name); emailNotice = 'unavailable'; }
    }
    delete conversation.notificationEmail;
    return successResponse({ conversation, emailNotice });
  } catch (error) { return handleApiError(error); }
}
