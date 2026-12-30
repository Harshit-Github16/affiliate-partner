import { getPublicCompany } from '@/services/public-company.service';
import { handleApiError, successResponse } from '@/lib/api-response';

export const runtime = 'nodejs';
export async function GET(req, { params }) {
  try {
    const { slug } = await params;
    const company = await getPublicCompany(slug);
    if (!company) return Response.json({ success: false, message: 'Company not found' }, { status: 404 });
    const response = successResponse({ company });
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error) { return handleApiError(error); }
}
