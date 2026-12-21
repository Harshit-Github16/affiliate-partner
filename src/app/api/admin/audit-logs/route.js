import { handleListAdminAuditLogs } from '@/controllers/admin.controller';
export const runtime = 'nodejs';
export async function GET(req) {
  return handleListAdminAuditLogs(req);
}
