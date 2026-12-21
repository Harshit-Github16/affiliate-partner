import { handleDeleteCompany, handleGetCompanyDetails, handleUpdateCompany } from '@/controllers/admin.controller';
export const runtime = 'nodejs';
export async function GET(req, context) {
  const { id } = await context.params;
  return handleGetCompanyDetails(req, id);
}
export async function PATCH(req, context) {
  const { id } = await context.params;
  return handleUpdateCompany(req, id);
}
export async function DELETE(req, context) {
  const { id } = await context.params;
  return handleDeleteCompany(req, id);
}
