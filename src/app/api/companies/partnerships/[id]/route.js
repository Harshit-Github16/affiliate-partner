import { handleDeletePartnership, handleSetupPartnership } from '@/controllers/company.controller';
export const runtime = 'nodejs';
export async function PATCH(req, context) {
  const { id } = await context.params;
  return handleSetupPartnership(req, id);
}
export async function DELETE(req, context) {
  const { id } = await context.params;
  return handleDeletePartnership(req, id);
}
