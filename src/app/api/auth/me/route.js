import { handleMe } from '@/controllers/auth.controller';
export const runtime = 'nodejs';
export async function GET(req) {
  return handleMe(req);
}
