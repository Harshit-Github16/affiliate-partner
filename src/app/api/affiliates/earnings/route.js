import { handleListAffiliateEarnings } from '@/controllers/affiliate.controller';
export const runtime = 'nodejs';
export async function GET(req) {
  return handleListAffiliateEarnings(req);
}
