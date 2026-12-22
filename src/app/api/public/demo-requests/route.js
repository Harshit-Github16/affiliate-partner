import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { handleApiError, successResponse } from '@/lib/api-response';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import DemoRequest from '@/models/DemoRequest';

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254).toLowerCase(),
  mobile: z.string().trim().min(7, 'Enter a valid mobile number').max(24).regex(/^\+?[0-9\s()\-]+$/, 'Enter a valid mobile number').refine((value) => value.replace(/\D/g, '').length >= 7, 'Enter a valid mobile number'),
  audience: z.enum(['company', 'partner']),
  companyName: z.string().trim().max(140).optional().default(''),
  message: z.string().trim().max(2000).optional().default(''),
});

export async function POST(req) {
  try {
    await checkRateLimit({ key: `demo:${getClientIp(req)}`, maxRequests: 5, windowSeconds: 900 });
    const input = schema.parse(await req.json());
    await connectDB();
    const request = await DemoRequest.create(input);
    return successResponse({ requestId: String(request._id) }, 'Demo request submitted', 201);
  } catch (error) { return handleApiError(error); }
}
