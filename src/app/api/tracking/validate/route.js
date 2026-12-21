import {
  handleApiError,
  SDK_CORS_HEADERS,
  sdkOptionsResponse,
  successResponse,
} from '@/lib/api-response';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import {
  authenticatePublishableOrSecretKey,
  getAttributionPlanContext,
  logIntegration,
  validateActiveReferralCode,
} from '@/services/tracking.service';
import { sdkValidateCodeSchema } from '@/validators/tracking.validator';

export const runtime = 'nodejs';

export async function OPTIONS() {
  return sdkOptionsResponse();
}

export async function POST(req) {
  const startedAt = Date.now();
  let companyId = null;
  try {
    const ip = getClientIp(req);
    await checkRateLimit({ key: `sdk:validate:${ip}`, maxRequests: 60, windowSeconds: 60 });
    const body = await req.json();
    const parsed = sdkValidateCodeSchema.parse(body);
    const { company } = await authenticatePublishableOrSecretKey(req, parsed.projectKey);
    companyId = company._id;

    const { codeDoc, partnership } = await validateActiveReferralCode({
      companyId: company._id,
      code: parsed.code, });
    const planContext = await getAttributionPlanContext({
      company,
      partnership,
      affiliateUserId: codeDoc.affiliateUserId,
    });

    await logIntegration({
      companyId,
      direction: 'sdk',
      endpoint: '/api/tracking/validate',
      method: 'POST',
      statusCode: 200,
      success: true,
      ipAddress: ip,
      latencyMs: Date.now() - startedAt,
      requestSummary: { code: codeDoc.code }, });

    return successResponse(
      {
        valid: true,
        code: codeDoc.code,
        partnershipId: String(partnership._id),
        ...planContext, }, 'Referral code is valid',
      200,
      SDK_CORS_HEADERS
    ); } catch (error) {
    if (companyId) {
      await logIntegration({
        companyId,
        direction: 'sdk',
        endpoint: '/api/tracking/validate',
        method: 'POST',
        statusCode: error?.statusCode || 400,
        success: false,
        errorMessage: error?.message,
        latencyMs: Date.now() - startedAt, }); }
    return handleApiError(error, SDK_CORS_HEADERS); }
}
