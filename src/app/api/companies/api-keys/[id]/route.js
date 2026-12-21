import { handleRevokeCompanyApiKey } from '@/controllers/company.controller';
export const runtime = 'nodejs';
export async function DELETE(req, context) {
  const { id } = await context.params;
  return handleRevokeCompanyApiKey(req, id);
}
