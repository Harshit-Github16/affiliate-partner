import { handleApproveCompanyCommission } from '@/controllers/company.controller';
export const runtime = 'nodejs';
export async function POST(req, context) {
  const { id } = await context.params;
  return handleApproveCompanyCommission(req, id);
}
