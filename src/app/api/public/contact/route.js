import { z } from 'zod';
import { handleApiError, successResponse } from '@/lib/api-response';
import { connectDB } from '@/lib/mongodb';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { enqueueEmailJob } from '@/jobs/queues';
import ContactInquiry from '@/models/ContactInquiry';

export const runtime = 'nodejs';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(120),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  companyName: z.string().trim().max(140).optional().default(''),
  inquiryType: z
    .enum(['company_onboarding', 'affiliate_support', 'influencer_partnership', 'general'])
    .default('general'),
  message: z.string().trim().min(10, 'Please enter at least 10 characters').max(2000),
});

export async function POST(req) {
  try {
    const ip = getClientIp(req);
    await checkRateLimit({ key: `contact:${ip}`, maxRequests: 10, windowSeconds: 300 });

    const body = await req.json();
    const parsed = contactSchema.parse(body);

    await connectDB();
    const inquiry = await ContactInquiry.create({
      ...parsed,
      ipAddress: ip, });

    await enqueueEmailJob({
      to: process.env.EMAIL_FROM || 'support@growpartner.com',
      subject: `[GrowPartner Contact] ${parsed.inquiryType} from ${parsed.name}`,
      html: `<p><strong>From:</strong> ${parsed.name} (${parsed.email})</p><p><strong>Company:</strong> ${parsed.companyName || 'N/A'}</p><p>${parsed.message}</p>`,
      text: `From: ${parsed.name} (${parsed.email})\n${parsed.message}`, });

    return successResponse(
      { inquiryId: String(inquiry._id) }, 'Thank you! Your message has been received and our team will respond shortly.',
      201
    ); } catch (error) {
    return handleApiError(error); }
}
