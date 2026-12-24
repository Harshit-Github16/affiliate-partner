import { handleResendVerification } from '@/controllers/auth.controller';
export const runtime = 'nodejs';
export async function POST(req) { return handleResendVerification(req); }
