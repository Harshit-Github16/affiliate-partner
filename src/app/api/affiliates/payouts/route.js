import { handleListAffiliatePayouts, handleRequestAffiliatePayout } from '@/controllers/affiliate.controller';
export const runtime = 'nodejs';
export async function GET(req) {
  return handleListAffiliatePayouts(req);
}
export async function POST(req) {
  return handleRequestAffiliatePayout(req);
}
