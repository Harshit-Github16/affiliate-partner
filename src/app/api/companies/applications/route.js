import { handleListCompanyApplications } from '@/controllers/company.controller';
export const runtime = 'nodejs';
export async function GET(req) {
  return handleListCompanyApplications(req);
}
