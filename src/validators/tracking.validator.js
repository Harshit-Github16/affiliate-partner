import { z } from 'zod';

export const sdkValidateCodeSchema = z.object({
  projectKey: z.string().min(1),
  code: z.string().trim().min(2).max(40).toUpperCase(),
});

export const sdkAttributionSchema = z.object({
  projectKey: z.string().min(1),
  visitorId: z.string().trim().min(4).max(120),
  code: z.string().trim().min(2).max(40).toUpperCase(),
  source: z.enum(['link', 'manual_promo']).default('link'),
  landingUrl: z.string().trim().max(1000).optional().default(''),
  referrerUrl: z.string().trim().max(1000).optional().default(''),
  plan: z
    .object({
      id: z.string().trim().max(80).optional().nullable().transform((v) => v || ''),
      name: z.string().trim().max(120).optional().nullable().transform((v) => v || ''),
      billingCycle: z.string().trim().max(40).optional().nullable().transform((v) => v || ''),
      originalPriceMinor: z.number().int().nonnegative().safe().optional().nullable(),
      discountMinor: z.number().int().nonnegative().safe().optional().nullable(),
      payableAmountMinor: z.number().int().nonnegative().safe().optional().nullable(),
      amountMinor: z.number().int().nonnegative().safe().optional().nullable(),
      currency: z.string().trim().min(3).max(3).toUpperCase().optional().nullable(),
    })
    .optional()
    .nullable(),
});

export const signupTrackingSchema = z.object({
  customerId: z.string().trim().min(1, 'customerId is required').max(120),
  referralCode: z.string().trim().min(2).max(40).toUpperCase().optional().nullable(),
  manualPromoCode: z.string().trim().min(2).max(40).toUpperCase().optional().nullable(),
  visitorId: z.string().trim().max(120).optional().nullable(),
  email: z.string().trim().email().toLowerCase().optional().nullable(),
  name: z.string().trim().max(120).optional().nullable(),
  currentPlan: z
    .object({
      id: z.string().trim().max(80).optional().nullable().transform((v) => v || ''),
      name: z.string().trim().max(120),
      billingCycle: z.string().trim().max(40).optional().nullable().transform((v) => v || ''),
      orderId: z.string().trim().max(80).optional().nullable().transform((v) => v || ''),
      originalPriceMinor: z.number().int().nonnegative().safe().optional().nullable(),
      discountMinor: z.number().int().nonnegative().safe().optional().nullable(),
      payableAmountMinor: z.number().int().nonnegative().safe().optional().nullable(),
      amountMinor: z.number().int().nonnegative().safe().optional().nullable(),
      currency: z.string().trim().min(3).max(3).toUpperCase().optional().nullable(),
      startsAt: z.string().datetime().optional().nullable(),
      endsAt: z.string().datetime().optional().nullable(),
    })
    .optional()
    .nullable(),
});

export const s2sConversionSchema = z.object({
  eventId: z.string().trim().min(1, 'eventId is required').max(150),
  originalEventId: z.string().trim().min(1).max(150).optional(),
  customerId: z.string().trim().min(1, 'customerId is required').max(120),
  eventType: z.enum(['purchase', 'renewal', 'refund', 'cancellation']),
  paymentStatus: z.enum(['paid', 'refunded', 'partially_refunded', 'cancelled', 'failed']),
  amountPaid: z.number().nonnegative().optional().nullable(),
  amountMinor: z.number().int().nonnegative().safe().optional().nullable(),
  originalPriceMinor: z.number().int().nonnegative().safe().optional().nullable(),
  discountMinor: z.number().int().nonnegative().safe().optional().nullable(),
  taxAmountMinor: z.number().int().nonnegative().safe().optional().nullable(),
  refundAmount: z.number().nonnegative().optional().nullable(),
  refundAmountMinor: z.number().int().nonnegative().optional().nullable(),
  currency: z.string().trim().min(3).max(3).toUpperCase().default('INR'),
  couponCode: z.string().trim().max(40).toUpperCase().optional().nullable(),
  referralCode: z.string().trim().max(40).toUpperCase().optional().nullable(),
  customer: z
    .object({
      email: z.string().trim().email().toLowerCase().optional().nullable(),
      name: z.string().trim().max(120).optional().nullable(), })
    .optional()
    .nullable(),
  plan: z
    .object({
      id: z.string().trim().max(80).optional().nullable().transform((v) => v || ''),
      name: z.string().trim().max(120).optional().nullable().transform((v) => v || ''),
      billingCycle: z.string().trim().max(40).optional().nullable().transform((v) => v || ''), })
    .optional()
    .nullable(),
  occurredAt: z.string().datetime().optional().nullable(),
});

export const s2sLoginSchema = z.object({
  eventId: z.string().trim().min(1).max(150),
  customerId: z.string().trim().min(1).max(120),
  eventType: z.literal('login'),
  occurredAt: z.string().datetime(),
  visitorId: z.string().trim().max(120).optional().nullable(),
  affiliateCode: z.string().trim().max(40).toUpperCase().optional().nullable(),
});
