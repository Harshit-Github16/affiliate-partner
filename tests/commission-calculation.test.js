import { describe, expect, it } from 'vitest';
import { computeCommissionMinor } from '@/services/commission.service';

describe('paid sale commission', () => {
  it('credits 20% for each of two ₹5,000 sales', () => {
    const sale = { amountMinor: 500000, taxAmountMinor: 0, commissionType: 'percentage', commissionValue: 2000 };
    expect(computeCommissionMinor(sale)).toBe(100000);
    expect(computeCommissionMinor(sale) + computeCommissionMinor(sale)).toBe(200000);
  });

  it('credits the agreed fixed amount for each paid sale', () => {
    expect(computeCommissionMinor({ amountMinor: 500000, commissionType: 'fixed', commissionValue: 20000 })).toBe(20000);
    expect(computeCommissionMinor({ amountMinor: 10000, commissionType: 'fixed', commissionValue: 20000 })).toBe(20000);
  });

  it('credits fixed commission for a completed zero-value order', () => {
    expect(computeCommissionMinor({ amountMinor: 0, commissionType: 'fixed', commissionValue: 20000 })).toBe(20000);
  });

  it('calculates percentage on payable excluding reported tax', () => {
    expect(computeCommissionMinor({ amountMinor: 118000, taxAmountMinor: 18000, commissionType: 'percentage', commissionValue: 2000 })).toBe(20000);
    expect(computeCommissionMinor({ amountMinor: 0, taxAmountMinor: 0, commissionType: 'percentage', commissionValue: 2000 })).toBe(0);
  });

  it('requires explicit valid tax for a positive percentage base', () => {
    expect(() => computeCommissionMinor({ amountMinor: 118000, commissionType: 'percentage', commissionValue: 2000 })).toThrow();
    expect(() => computeCommissionMinor({ amountMinor: 118000, taxAmountMinor: 118001, commissionType: 'percentage', commissionValue: 2000 })).toThrow();
  });
});
