import { describe, expect, it } from 'vitest';
import {
  s2sConversionSchema,
  sdkAttributionSchema,
  signupTrackingSchema,
} from '@/validators/tracking.validator';

const purchase = { eventId: 'payment_123', customerId: 'customer_123', eventType: 'purchase', paymentStatus: 'paid', amountMinor: 80000 };

describe('conversion pricing contract', () => {
  it('preserves the verified price breakdown, including a zero discount', () => {
    expect(s2sConversionSchema.parse({ ...purchase, originalPriceMinor: 80000, discountMinor: 0 })).toMatchObject({ originalPriceMinor: 80000, discountMinor: 0, amountMinor: 80000 });
  });

  it('rejects negative, fractional, and unsafe pricing values', () => {
    for (const value of [-1, 0.5, Number.MAX_SAFE_INTEGER + 1]) {
      expect(s2sConversionSchema.safeParse({ ...purchase, originalPriceMinor: value }).success).toBe(false);
      expect(s2sConversionSchema.safeParse({ ...purchase, discountMinor: value }).success).toBe(false);
    }
  });

  it('remains compatible with existing conversion payloads', () => {
    const result = s2sConversionSchema.parse(purchase);
    expect(result.originalPriceMinor).toBeUndefined();
    expect(result.discountMinor).toBeUndefined();
  });

  it('accepts attribution and signup plan pricing breakdown including zero payable amount', () => {
    const attr = sdkAttributionSchema.parse({
      projectKey: 'pk_live_test',
      visitorId: 'vis_001',
      code: 'IMRAN_20',
      plan: {
        id: '43',
        name: 'Option_Simulator_Niftytrder_Prime_1_Year',
        billingCycle: 'yearly',
        originalPriceMinor: 699000,
        discountMinor: 699000,
        payableAmountMinor: 0,
        currency: 'INR',
      },
    });
    expect(attr.plan.payableAmountMinor).toBe(0);

    const signup = signupTrackingSchema.parse({
      customerId: 'USER_1',
      visitorId: 'vis_001',
      currentPlan: {
        id: '43',
        name: 'Option_Simulator_Niftytrder_Prime_1_Year',
        billingCycle: 'yearly',
        orderId: null,
        originalPriceMinor: 699000,
        discountMinor: 699000,
        payableAmountMinor: 0,
        currency: 'INR',
        startsAt: null,
        endsAt: null,
      },
    });
    expect(signup.currentPlan.originalPriceMinor).toBe(699000);
    expect(signup.currentPlan.discountMinor).toBe(699000);
    expect(signup.currentPlan.payableAmountMinor).toBe(0);
  });
});
