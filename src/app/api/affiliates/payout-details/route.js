import { handleUpdateAffiliatePayoutDetails } from '@/controllers/affiliate.controller';
export const runtime = 'nodejs';
export async function PUT(req) {
  return handleUpdateAffiliatePayoutDetails(req);
}
