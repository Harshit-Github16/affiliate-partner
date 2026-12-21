import { handleGetCompanySettings, handleUpdateCompanySettings } from '@/controllers/company.controller';
export const runtime = 'nodejs';
export async function GET(req) {
  return handleGetCompanySettings(req);
}
export async function PATCH(req) {
  return handleUpdateCompanySettings(req);
}
