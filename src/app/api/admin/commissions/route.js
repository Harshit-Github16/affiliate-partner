import { handleListAdminCommissions } from '@/controllers/admin.controller';
export const runtime = 'nodejs';
export async function GET(req) {
  return handleListAdminCommissions(req);
}
