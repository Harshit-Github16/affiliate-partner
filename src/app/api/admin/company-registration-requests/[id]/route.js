import { handleApiError, successResponse } from '@/lib/api-response';
import { ROLES } from '@/lib/constants';
import { NotFoundError } from '@/lib/errors';
import { connectDB } from '@/lib/mongodb';
import { requireAuth } from '@/middleware/auth';
import { CompanyRegistrationRequest } from '@/models';
import { reviewCompanyRegistrationRequestSchema } from '@/validators/company-registration.validator';

export const runtime = 'nodejs';

export async function PATCH(req, context) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    const { id } = await context.params;
    const parsed = reviewCompanyRegistrationRequestSchema.parse(await req.json());
    await connectDB();

    const request = await CompanyRegistrationRequest.findOneAndUpdate(
      { _id: id, status: { $ne: 'pending_verification' } },
      {
        ...parsed,
        reviewedBy: user._id,
        reviewedAt: new Date(),
      },
      { new: true, runValidators: true }
    ).lean();

    if (!request) throw new NotFoundError('Registration request not found');
    return successResponse({ request }, 'Registration request updated');
  } catch (error) {
    return handleApiError(error);
  }
}
