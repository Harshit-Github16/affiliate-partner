import { handleCreateCompany, handleListCompanies } from '@/controllers/admin.controller';
export const runtime = 'nodejs';
export async function GET(req) {
  return handleListCompanies(req);
}
export async function POST(req) {
  return handleCreateCompany(req);
}
