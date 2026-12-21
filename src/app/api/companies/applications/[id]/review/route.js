import { handleReviewApplication } from '@/controllers/company.controller';
export const runtime = 'nodejs';
export async function POST(req, context) {
  const { id } = await context.params;
  return handleReviewApplication(req, id);
}
