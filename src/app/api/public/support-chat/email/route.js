import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { handleApiError, successResponse } from '@/lib/api-response';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { verifySameOrigin } from '@/middleware/auth';
import { enqueueEmailJob } from '@/jobs/queues';
import SupportConversation from '@/models/SupportConversation';

export const runtime = 'nodejs';
const hash = (value) => createHash('sha256').update(value).digest('hex');
const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('send'), email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()) }),
  z.object({ action: z.literal('verify'), code: z.string().regex(/^\d{6}$/) }),
  z.object({ action: z.literal('remove') }),
]);

export async function POST(req) {
  try {
    verifySameOrigin(req);
    const token = req.cookies.get('gp_support_session')?.value || '';
    if (!/^[a-f0-9]{64}$/.test(token)) return Response.json({ success: false, message: 'Send a message before adding an email.' }, { status: 401 });
    const input = schema.parse(await req.json());
    await checkRateLimit({ key: `support:email:${getClientIp(req)}:${input.action}`, maxRequests: input.action === 'send' ? 3 : 15, windowSeconds: input.action === 'send' ? 3600 : 600 });
    await connectDB();
    const tokenHash = hash(token);
    if (input.action === 'remove') {
      const updated = await SupportConversation.findOneAndUpdate({ tokenHash }, { $set: { notificationEmail: null, pendingEmail: null, emailCodeHash: null, emailCodeExpiresAt: null, emailCodeAttempts: 0 } });
      if (!updated) return Response.json({ success: false, message: 'Chat session not found.' }, { status: 404 });
      return successResponse({ emailVerified: false }, 'Email notifications disabled');
    }
    if (input.action === 'send') {
      const code = String(randomInt(0, 1000000)).padStart(6, '0');
      const updated = await SupportConversation.findOneAndUpdate({ tokenHash, status: 'open' }, { $set: { notificationEmail: null, pendingEmail: input.email, emailCodeHash: hash(`${token}:${code}`), emailCodeExpiresAt: new Date(Date.now() + 10 * 60 * 1000), emailCodeAttempts: 0 } });
      if (!updated) return Response.json({ success: false, message: 'Chat session not found or closed.' }, { status: 404 });
      const delivery = await enqueueEmailJob({ to: input.email, subject: 'Verify your GrowPartner support email', text: `Your support email verification code is ${code}. It expires in 10 minutes.`, html: `<p>Your support email verification code is <strong>${code}</strong>.</p><p>It expires in 10 minutes.</p>` });
      if (!delivery.queued && !delivery.delivered && !delivery.skippedInTest) return Response.json({ success: false, message: 'Verification email could not be sent. Try again later.' }, { status: 503 });
      return successResponse({ queued: Boolean(delivery.queued) }, 'Verification email requested');
    }
    const record = await SupportConversation.findOneAndUpdate({ tokenHash, status: 'open', emailCodeExpiresAt: { $gt: new Date() }, emailCodeAttempts: { $lt: 5 }, emailCodeHash: { $ne: null } }, { $inc: { emailCodeAttempts: 1 } }, { new: true }).select('+pendingEmail +emailCodeHash +emailCodeAttempts').lean();
    if (!record || !record.pendingEmail || !record.emailCodeHash) return Response.json({ success: false, message: 'Code expired or too many attempts. Request a new code.' }, { status: 422 });
    const actual = Buffer.from(hash(`${token}:${input.code}`), 'hex');
    const expected = Buffer.from(record.emailCodeHash, 'hex');
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return Response.json({ success: false, message: 'Incorrect verification code.' }, { status: 422 });
    const updated = await SupportConversation.findOneAndUpdate({ _id: record._id, emailCodeHash: record.emailCodeHash, emailCodeExpiresAt: { $gt: new Date() } }, { $set: { notificationEmail: record.pendingEmail, pendingEmail: null, emailCodeHash: null, emailCodeExpiresAt: null, emailCodeAttempts: 0 } });
    if (!updated) return Response.json({ success: false, message: 'Code expired or already used.' }, { status: 409 });
    return successResponse({ emailVerified: true }, 'Email verified');
  } catch (error) { return handleApiError(error); }
}
