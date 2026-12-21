import { handleApiError, successResponse } from '@/lib/api-response';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { connectDB } from '@/lib/mongodb';
import { authenticateS2SRequest, logIntegration } from '@/services/tracking.service';
import { s2sLoginSchema } from '@/validators/tracking.validator';
import LoginEvent from '@/models/LoginEvent';

export const runtime = 'nodejs';

export async function POST(req) {
  const startedAt = Date.now();
  const ip = getClientIp(req);
  let companyId = null;
  let eventId = null;
  try {
    await checkRateLimit({ key: `s2s:login:${ip}`, maxRequests: 120, windowSeconds: 60 });
    const rawBody = await req.text();
    const { company } = await authenticateS2SRequest(req, rawBody);
    companyId = company._id;
    const input = s2sLoginSchema.parse(JSON.parse(rawBody || '{}'));
    eventId = input.eventId;
    await connectDB();
    const result = await LoginEvent.updateOne(
      { companyId, eventId },
      { $setOnInsert: {
        companyId, eventId, externalCustomerId: input.customerId,
        occurredAt: new Date(input.occurredAt),
        visitorId: input.visitorId || '', affiliateCode: input.affiliateCode || '',
      } },
      { upsert: true }
    );
    await logIntegration({ companyId, direction: 's2s', endpoint: '/api/v1/s2s/logins', method: 'POST',
      eventId, statusCode: 200, success: true, ipAddress: ip, latencyMs: Date.now() - startedAt,
      requestSummary: { customerId: input.customerId, duplicatePrevented: result.upsertedCount === 0 } });
    return successResponse({ eventId, duplicatePrevented: result.upsertedCount === 0 }, 'Login event recorded');
  } catch (error) {
    if (companyId) await logIntegration({ companyId, direction: 's2s', endpoint: '/api/v1/s2s/logins', method: 'POST',
      eventId, statusCode: error?.statusCode || 400, success: false, errorMessage: error?.message,
      ipAddress: ip, latencyMs: Date.now() - startedAt });
    return handleApiError(error);
  }
}
