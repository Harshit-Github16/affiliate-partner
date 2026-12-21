import { describe, expect, it } from 'vitest';
import { computeCommissionMinor } from '@/services/commission.service';

describe('paid sale commission', () => {
  it('credits 20% for each of two ₹5,000 sales', () => {
    const sale = { amountMinor: 500000, commissionType: 'percentage', commissionValue: 2000 };
    expect(computeCommissionMinor(sale)).toBe(100000);
    expect(computeCommissionMinor(sale) + computeCommissionMinor(sale)).toBe(200000);
  });

  it('credits the agreed fixed amount for each paid sale', () => {
    expect(computeCommissionMinor({ amountMinor: 500000, commissionType: 'fixed', commissionValue: 20000 })).toBe(20000);
    expect(computeCommissionMinor({ amountMinor: 10000, commissionType: 'fixed', commissionValue: 20000 })).toBe(20000);
  });

  it('does not create commission for zero-value sales', () => {
    expect(computeCommissionMinor({ amountMinor: 0, commissionType: 'fixed', commissionValue: 20000 })).toBe(0);
  });
});
