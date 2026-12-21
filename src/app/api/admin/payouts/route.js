import { handleListAdminPayouts } from '@/controllers/admin.controller';
export const runtime = 'nodejs';
export async function GET(req) {
  return handleListAdminPayouts(req);
}
