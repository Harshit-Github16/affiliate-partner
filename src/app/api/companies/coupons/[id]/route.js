import { handleUpdateCompanyCoupon } from '@/controllers/company.controller';
export const runtime = 'nodejs';
export async function PATCH(req, context) {
  const { id } = await context.params;
  return handleUpdateCompanyCoupon(req, id);
}
