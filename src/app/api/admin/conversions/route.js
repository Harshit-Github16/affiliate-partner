import { handleListAdminConversions } from '@/controllers/admin.controller';
export const runtime = 'nodejs';
export async function GET(req) {
  return handleListAdminConversions(req);
}
