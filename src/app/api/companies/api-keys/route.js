import { handleCreateCompanyApiKey, handleListCompanyApiKeys } from '@/controllers/company.controller';
export const runtime = 'nodejs';
export async function GET(req) {
  return handleListCompanyApiKeys(req);
}
export async function POST(req) {
  return handleCreateCompanyApiKey(req);
}
