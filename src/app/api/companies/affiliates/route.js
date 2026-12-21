import { handleDirectAddAffiliate, handleListCompanyAffiliates } from '@/controllers/company.controller';
export const runtime = 'nodejs';
export async function GET(req) {
  return handleListCompanyAffiliates(req);
}
export async function POST(req) {
  return handleDirectAddAffiliate(req);
}
