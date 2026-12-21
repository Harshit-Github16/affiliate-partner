import { handleResetCompanyAdmin } from '@/controllers/admin.controller';
export const runtime = 'nodejs';
export async function POST(req, context) {
  const { id } = await context.params;
  return handleResetCompanyAdmin(req, id);
}
