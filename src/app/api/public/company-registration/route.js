import { handleApiError, successResponse } from '@/lib/api-response';
import { connectDB } from '@/lib/mongodb';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { enqueueEmailJob } from '@/jobs/queues';
import { CompanyRegistrationRequest } from '@/models';
import { companyRegistrationRequestSchema } from '@/validators/company-registration.validator';

export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const ipAddress = getClientIp(req);
    await checkRateLimit({
      key: `company-registration:${ipAddress}`,
      maxRequests: 5,
      windowSeconds: 900,
    });

    const parsed = companyRegistrationRequestSchema.parse(await req.json());
    await connectDB();

    const request = await CompanyRegistrationRequest.create({ ...parsed, ipAddress });

    await enqueueEmailJob({
      to: process.env.EMAIL_FROM || 'support@growpartner.com',
      subject: `[Company registration] ${parsed.companyName}`,
      html: `<p><strong>Company:</strong> ${parsed.companyName}</p><p><strong>Contact:</strong> ${parsed.contactPerson} (${parsed.businessEmail}, ${parsed.mobile})</p><p><strong>Website:</strong> ${parsed.website}</p><p><strong>Category:</strong> ${parsed.category}</p><p>${parsed.message || ''}</p>`,
      text: `Company: ${parsed.companyName}\nContact: ${parsed.contactPerson}\nEmail: ${parsed.businessEmail}\nMobile: ${parsed.mobile}\nWebsite: ${parsed.website}\nCategory: ${parsed.category}\n${parsed.message || ''}`,
    });

    return successResponse(
      { requestId: String(request._id) },
      'Registration request submitted. Our team will contact you shortly.',
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}
