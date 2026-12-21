import { handleCreateCommissionRule } from '@/controllers/company.controller';
export const runtime = 'nodejs';
export async function POST(req) {
  return handleCreateCommissionRule(req);
}
