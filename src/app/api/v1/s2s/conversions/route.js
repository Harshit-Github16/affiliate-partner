import { handleApiError, successResponse } from '@/lib/api-response';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import {
  authenticateS2SRequest,
  logIntegration,
  processS2SConversion,
} from '@/services/tracking.service';
import { s2sConversionSchema } from '@/validators/tracking.validator';

export const runtime = 'nodejs';

export async function POST(req) {
  const startedAt = Date.now();
  let companyId = null;
  let eventId = null;
  const ip = getClientIp(req);

  try {
    await checkRateLimit({ key: `s2s:conv:${ip}`, maxRequests: 120, windowSeconds: 60 });
    const rawBody = await req.text();
    const { company } = await authenticateS2SRequest(req, rawBody);
    companyId = company._id;

    const jsonBody = JSON.parse(rawBody || '{}');
    const parsed = s2sConversionSchema.parse(jsonBody);
    eventId = parsed.eventId;

    const result = await processS2SConversion({ company, input: parsed, rawBody });

    await logIntegration({
      companyId,
      direction: 's2s',
      endpoint: '/api/v1/s2s/conversions',
      method: 'POST',
      eventId,
      statusCode: 200,
      success: true,
      ipAddress: ip,
      latencyMs: Date.now() - startedAt,
      requestSummary: {
        customerId: parsed.customerId,
        eventType: parsed.eventType,
        idempotent: result.idempotent, }, });

    return successResponse(
      {
        idempotent: result.idempotent,
        conversion: {
          id: String(result.conversion._id),
          eventId: result.conversion.eventId,
          eventType: result.conversion.eventType,
          paymentStatus: result.conversion.paymentStatus,
          amountMinor: result.conversion.amountMinor,
          originalPriceMinor: result.conversion.originalPriceMinor ?? null,
          discountMinor: result.conversion.discountMinor ?? null,
          taxAmountMinor: result.conversion.taxAmountMinor ?? null,
          currency: result.conversion.currency,
          referralCode: result.conversion.referralCode, },
        commissionLedger: result.ledgerEntry
          ? {
              id: String(result.ledgerEntry._id),
              entryType: result.ledgerEntry.entryType,
              amountMinor: result.ledgerEntry.amountMinor,
              status: result.ledgerEntry.status,
              commissionBaseMinor: result.ledgerEntry.ruleSnapshot?.commissionBaseMinor ?? null,
              requiresOrderVerification: Boolean(result.ledgerEntry.ruleSnapshot?.requiresOrderVerification), }
          : null, },
      result.idempotent
        ? 'Event already processed (idempotent replay)'
        : 'Conversion recorded and commission processed'
    ); } catch (error) {
    if (companyId) {
      await logIntegration({
        companyId,
        direction: 's2s',
        endpoint: '/api/v1/s2s/conversions',
        method: 'POST',
        eventId,
        statusCode: error?.statusCode || 400,
        success: false,
        errorMessage: error?.message,
        ipAddress: ip,
        latencyMs: Date.now() - startedAt, }); }
    return handleApiError(error); }
}
