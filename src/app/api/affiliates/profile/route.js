import { handleGetAffiliateProfile, handleUpdateAffiliateProfile } from '@/controllers/affiliate.controller';
export const runtime = 'nodejs';
export async function GET(req) {
  return handleGetAffiliateProfile(req);
}
export async function PATCH(req) {
  return handleUpdateAffiliateProfile(req);
}
