import { connectDB } from '@/lib/mongodb';
import { COMPANY_STATUS } from '@/lib/constants';
import { Company, CompanyProgram } from '@/models';

export async function getPublicCompany(slug) {
  if (typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 160) return null;
  await connectDB();
  const company = await Company.findOne({ slug, status: COMPANY_STATUS.ACTIVE, isPublic: true })
    .select('name slug website category description logoUrl publicProfile settings.defaultCurrency settings.attributionWindowDays settings.minPayoutMinor settings.commissionHoldDays settings.allowRenewalCommissions').lean();
  if (!company) return null;
  const program = await CompanyProgram.findOne({ companyId: company._id, isActive: true, isDefault: true })
    .select('name description commissionType commissionValue eligibleEvents planId').lean();
  return {
    name: company.name, slug: company.slug, website: company.website, category: company.category,
    description: company.description || '', logoUrl: company.logoUrl || '',
    benefits: company.publicProfile?.benefits || [],
    plans: (company.publicProfile?.plans || []).map(({ name, price, details }) => ({ name, price, details })),
    currency: company.settings?.defaultCurrency || 'INR',
    attributionWindowDays: company.settings?.attributionWindowDays ?? null,
    minPayoutMinor: company.settings?.minPayoutMinor ?? null,
    commissionHoldDays: company.settings?.commissionHoldDays ?? null,
    allowRenewalCommissions: company.settings?.allowRenewalCommissions ?? null,
    program: program ? { name: program.name, description: program.description || '', commissionType: program.commissionType, commissionValue: program.commissionValue, eligibleEvents: program.eligibleEvents || [], planId: program.planId || null } : null,
  };
}
