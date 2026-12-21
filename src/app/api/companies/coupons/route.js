import { handleCreateCompanyCoupon, handleListCompanyCoupons } from '@/controllers/company.controller';
export const runtime = 'nodejs';
export async function GET(req) {
  return handleListCompanyCoupons(req);
}
export async function POST(req) {
  return handleCreateCompanyCoupon(req);
}
