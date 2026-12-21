import { handleExploreCompanies } from '@/controllers/affiliate.controller';
export const runtime = 'nodejs';
export async function GET(req) {
  return handleExploreCompanies(req);
}
