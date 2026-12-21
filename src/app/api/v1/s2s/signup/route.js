import { handleApiError, successResponse } from '@/lib/api-response';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { authenticateS2SRequest, logIntegration, trackCustomerSignup } from '@/services/tracking.service';
import { signupTrackingSchema } from '@/validators/tracking.validator';

export const runtime = 'nodejs';

export async function POST(req) {
  const startedAt = Date.now();
  const ip = getClientIp(req);
  let companyId = null;
  try {
    await checkRateLimit({ key: `s2s:signup:${ip}`, maxRequests: 120, windowSeconds: 60 });
    const rawBody = await req.text();
    const { company } = await authenticateS2SRequest(req, rawBody);
    companyId = company._id;
    const input = signupTrackingSchema.parse(JSON.parse(rawBody || '{}'));
    const result = await trackCustomerSignup({ company, input });
    await logIntegration({ companyId, direction: 's2s', endpoint: '/api/v1/s2s/signup', method: 'POST',
      statusCode: 200, success: true, ipAddress: ip, latencyMs: Date.now() - startedAt,
      requestSummary: { customerId: input.customerId, duplicatePrevented: result.duplicatePrevented } });
    return successResponse({ duplicatePrevented: result.duplicatePrevented,
      externalCustomerId: result.customer.externalCustomerId }, 'Signup attribution recorded');
  } catch (error) {
    if (companyId) await logIntegration({ companyId, direction: 's2s', endpoint: '/api/v1/s2s/signup', method: 'POST',
      statusCode: error?.statusCode || 400, success: false, errorMessage: error?.message,
      ipAddress: ip, latencyMs: Date.now() - startedAt });
    return handleApiError(error);
  }
}
