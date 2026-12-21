import { handleApplyToCompany, handleListAffiliateApplications } from '@/controllers/affiliate.controller';
export const runtime = 'nodejs';
export async function GET(req) {
  return handleListAffiliateApplications(req);
}
export async function POST(req) {
  return handleApplyToCompany(req);
}
