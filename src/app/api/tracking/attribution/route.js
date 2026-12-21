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
  recordSdkAttribution,
} from '@/services/tracking.service';
import { sdkAttributionSchema } from '@/validators/tracking.validator';

export const runtime = 'nodejs';

export async function OPTIONS() {
  return sdkOptionsResponse();
}

export async function POST(req) {
  const startedAt = Date.now();
  let companyId = null;
  try {
    const ip = getClientIp(req);
    await checkRateLimit({ key: `sdk:attr:${ip}`, maxRequests: 60, windowSeconds: 60 });
    const body = await req.json();
    const parsed = sdkAttributionSchema.parse(body);
    const { company } = await authenticatePublishableOrSecretKey(req, parsed.projectKey);
    companyId = company._id;

    const result = await recordSdkAttribution({
      company,
      visitorId: parsed.visitorId,
      code: parsed.code,
      source: parsed.source,
      landingUrl: parsed.landingUrl,
      referrerUrl: parsed.referrerUrl,
      plan: parsed.plan || null,
      ipAddress: ip,
      userAgent: req.headers.get('user-agent') || '', });

    await logIntegration({
      companyId,
      direction: 'sdk',
      endpoint: '/api/tracking/attribution',
      method: 'POST',
      statusCode: 200,
      success: true,
      ipAddress: ip,
      latencyMs: Date.now() - startedAt,
      requestSummary: { code: parsed.code, source: parsed.source }, });

    return successResponse(result, 'Attribution recorded', 200, SDK_CORS_HEADERS); } catch (error) {
    if (companyId) {
      await logIntegration({
        companyId,
        direction: 'sdk',
        endpoint: '/api/tracking/attribution',
        method: 'POST',
        statusCode: error?.statusCode || 400,
        success: false,
        errorMessage: error?.message,
        latencyMs: Date.now() - startedAt, }); }
    return handleApiError(error, SDK_CORS_HEADERS); }
}
