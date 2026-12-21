import { handleGetCompanyAnalytics } from '@/controllers/company.controller';
export const runtime = 'nodejs';
export async function GET(req) {
  return handleGetCompanyAnalytics(req);
}
