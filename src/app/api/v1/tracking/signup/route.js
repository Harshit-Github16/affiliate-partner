import {
  handleApiError,
  SDK_CORS_HEADERS,
  sdkOptionsResponse,
  successResponse,
} from '@/lib/api-response';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import {
  authenticatePublishableOrSecretKey,
  logIntegration,
  trackCustomerSignup,
} from '@/services/tracking.service';
import { signupTrackingSchema } from '@/validators/tracking.validator';

export const runtime = 'nodejs';

export async function OPTIONS() {
  return sdkOptionsResponse();
}

export async function POST(req) {
  const startedAt = Date.now();
  let companyId = null;
  const ip = getClientIp(req);

  try {
    await checkRateLimit({ key: `tracking:signup:${ip}`, maxRequests: 100, windowSeconds: 60 });
    const body = await req.json();
    const { company } = await authenticatePublishableOrSecretKey(req, body?.projectKey || null);
    companyId = company._id;

    const parsed = signupTrackingSchema.parse(body);
    const result = await trackCustomerSignup({ company, input: parsed, source: 'browser_unverified' });

    await logIntegration({
      companyId,
      direction: 'sdk',
      endpoint: '/api/v1/tracking/signup',
      method: 'POST',
      statusCode: 200,
      success: true,
      ipAddress: ip,
      latencyMs: Date.now() - startedAt,
      requestSummary: {
        customerId: parsed.customerId,
        referralCode: result.customer?.referralCode,
        duplicatePrevented: result.duplicatePrevented, }, });

    return successResponse(
      {
        duplicatePrevented: result.duplicatePrevented,
        customer: {
          id: String(result.customer._id),
          identitySource: result.customer.identitySource,
          externalCustomerId: result.customer.externalCustomerId,
          referralCode: result.customer.referralCode,
          attributionSource: result.customer.attributionSource,
          attributedAt: result.customer.attributedAt, }, },
      result.duplicatePrevented
        ? 'Customer already attributed (duplicate prevented)'
        : 'Customer signup attributed successfully',
      200,
      SDK_CORS_HEADERS
    ); } catch (error) {
    if (companyId) {
      await logIntegration({
        companyId,
        direction: 'sdk',
        endpoint: '/api/v1/tracking/signup',
        method: 'POST',
        statusCode: error?.statusCode || 400,
        success: false,
        errorMessage: error?.message,
        ipAddress: ip,
        latencyMs: Date.now() - startedAt, }); }
    return handleApiError(error, SDK_CORS_HEADERS); }
}
