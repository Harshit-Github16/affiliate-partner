import { randomBytes, createHash } from 'node:crypto';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { handleApiError, successResponse } from '@/lib/api-response';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { verifySameOrigin } from '@/middleware/auth';
import SupportConversation from '@/models/SupportConversation';
import User from '@/models/User';
import { ROLES, USER_STATUS } from '@/lib/constants';
import { createNotification } from '@/services/notification.service';

export const runtime = 'nodejs';
const COOKIE = 'gp_support_session';
const hash = (token) => createHash('sha256').update(token).digest('hex');
const getToken = (req) => { const token = req.cookies.get(COOKIE)?.value || ''; return /^[a-f0-9]{64}$/.test(token) ? token : null; };
const publicView = (conversation) => ({ status: conversation.status, emailVerified: Boolean(conversation.notificationEmail), messages: conversation.messages.map(({ _id, sender, text, sentAt }) => ({ id: String(_id), sender, text, sentAt })) });

export async function GET(req) {
  try {
    await checkRateLimit({ key: `support:read:${getClientIp(req)}`, maxRequests: 180, windowSeconds: 60 });
    const token = getToken(req);
    if (!token) return successResponse({ conversation: null });
    await connectDB();
    const conversation = await SupportConversation.findOne({ tokenHash: hash(token) }).select('+notificationEmail').lean();
    return successResponse({ conversation: conversation ? publicView(conversation) : null });
  } catch (error) { return handleApiError(error); }
}

export async function POST(req) {
  try {
    verifySameOrigin(req);
    await checkRateLimit({ key: `support:send:${getClientIp(req)}`, maxRequests: 15, windowSeconds: 60 });
    const { text } = z.object({ text: z.string().trim().min(1).max(2000) }).parse(await req.json());
    await connectDB();
    let token = getToken(req);
    let conversation = token ? await SupportConversation.findOne({ tokenHash: hash(token) }).select('+notificationEmail') : null;
    if (conversation?.status === 'closed') return Response.json({ success: false, message: 'This conversation is closed. Start a new chat.' }, { status: 409 });
    if (!conversation) {
      token = randomBytes(32).toString('hex');
      conversation = await SupportConversation.create({ tokenHash: hash(token), messages: [{ sender: 'visitor', text }], lastMessageAt: new Date() });
    } else {
      conversation = await SupportConversation.findOneAndUpdate({ _id: conversation._id, status: 'open', 'messages.99': { $exists: false } }, { $push: { messages: { sender: 'visitor', text } }, $set: { lastMessageAt: new Date() } }, { new: true }).select('+notificationEmail');
      if (!conversation) return Response.json({ success: false, message: 'Conversation is closed or full.' }, { status: 409 });
    }
    try {
      const admins = await User.find({ role: ROLES.SUPER_ADMIN, status: USER_STATUS.ACTIVE }).select('_id').lean();
      await Promise.all(admins.map((admin) => createNotification({ userId: admin._id, type: 'support_message', title: 'New support message', message: 'A website visitor sent a support message.', link: '/admin/support-chat' })));
    } catch (error) { console.error('[Support] Admin notification failed', error?.name); }
    const response = successResponse({ conversation: publicView(conversation) });
    response.cookies.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 });
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error) { return handleApiError(error); }
}
