import { handleListAdminAffiliates } from '@/controllers/admin.controller';
export const runtime = 'nodejs';
export async function GET(req) {
  return handleListAdminAffiliates(req);
}
