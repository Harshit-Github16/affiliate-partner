import { z } from 'zod';
import { handleApiError, successResponse } from '@/lib/api-response';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { connectDB } from '@/lib/mongodb';
import { verifySameOrigin } from '@/middleware/auth';
import { verifyCompanyRequest } from '@/services/company-request-verification.service';

export const runtime = 'nodejs';
const schema = z.object({ requestId: z.string().regex(/^[0-9a-f]{24}$/i), otp: z.string().regex(/^\d{6}$/) });
export async function POST(req) {
  try {
    verifySameOrigin(req);
    await checkRateLimit({ key: `company-verify:${getClientIp(req)}`, maxRequests: 20, windowSeconds: 900 });
    const { requestId, otp } = schema.parse(await req.json());
    await checkRateLimit({ key: `company-verify-request:${requestId}`, maxRequests: 10, windowSeconds: 900 });
    await connectDB();
    return successResponse(await verifyCompanyRequest(requestId, otp), 'Email verified and request submitted.');
  } catch (error) { return handleApiError(error); }
}
