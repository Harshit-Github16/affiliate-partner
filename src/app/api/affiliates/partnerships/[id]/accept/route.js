import { handleAcceptPartnershipInvite } from '@/controllers/affiliate.controller';
export const runtime = 'nodejs';
export async function POST(req, context) {
  const { id } = await context.params;
  return handleAcceptPartnershipInvite(req, id);
}
