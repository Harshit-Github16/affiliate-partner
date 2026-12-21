import { handleGetAdminAffiliate, handleUpdateAdminAffiliate } from '@/controllers/admin.controller';
export const runtime = 'nodejs';
export async function GET(req, context) {
  const { id } = await context.params;
  return handleGetAdminAffiliate(req, id);
}
export async function PATCH(req, context) {
  const { id } = await context.params;
  return handleUpdateAdminAffiliate(req, id);
}
