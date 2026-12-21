import { handleMfaDisable } from '@/controllers/auth.controller';
export const runtime = 'nodejs';
export async function POST(req) {
  return handleMfaDisable(req);
}
