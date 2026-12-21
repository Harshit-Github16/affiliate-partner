import { handleAcceptInvite } from '@/controllers/auth.controller';
export const runtime = 'nodejs';
export async function POST(req) {
  return handleAcceptInvite(req);
}
