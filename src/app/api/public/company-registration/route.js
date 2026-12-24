import { handleApiError, successResponse } from '@/lib/api-response';
import { connectDB } from '@/lib/mongodb';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { verifySameOrigin } from '@/middleware/auth';
import { createPendingCompanyRequest } from '@/services/company-request-verification.service';
import { companyRegistrationRequestSchema } from '@/validators/company-registration.validator';

export const runtime = 'nodejs';
export async function POST(req) {
  try {
    verifySameOrigin(req);
    const ipAddress = getClientIp(req);
    await checkRateLimit({ key: `company-registration:${ipAddress}`, maxRequests: 5, windowSeconds: 900 });
    const parsed = companyRegistrationRequestSchema.parse(await req.json());
    await checkRateLimit({ key: `company-registration-email:${parsed.businessEmail}`, maxRequests: 5, windowSeconds: 900 });
    await connectDB();
    const result = await createPendingCompanyRequest(parsed, ipAddress);
    return successResponse(result, 'Verify your business email to submit your request.', 201);
  } catch (error) { return handleApiError(error); }
}
