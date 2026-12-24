import { describe, expect, it } from 'vitest';
import { createCompanySchema } from '@/validators/company.validator';
import { directAddAffiliateSchema } from '@/validators/affiliate.validator';

const company = { name: 'Company', website: 'https://example.test', businessEmail: 'business@example.test', contactPerson: 'Admin Name', mobile: '1234567890', category: 'SaaS', adminEmail: 'admin@example.test' };

describe('company admin setup validation', () => {
  it('drops a stale password for email invitation', () => {
    const parsed = createCompanySchema.parse({ ...company, sendInviteOnly: true, adminPassword: '123456789' });
    expect(parsed.adminPassword).toBeUndefined();
  });
  it('requires invitation mode even if a caller requests direct password setup', () => {
    const parsed = createCompanySchema.parse({ ...company, sendInviteOnly: false, adminPassword: '123456789' });
    expect(parsed.sendInviteOnly).toBe(true);
    expect(parsed.adminPassword).toBeUndefined();
  });
});

it('does not accept an administrator-provided password for a new partner', () => {
  const parsed = directAddAffiliateSchema.parse({ fullName: 'Test Partner', email: 'partner@example.test', affiliateType: 'affiliate', commissionType: 'percentage', commissionValue: 1000, promoCode: 'TESTCODE', password: 'OldPass123' });
  expect(parsed.password).toBeUndefined();
});
