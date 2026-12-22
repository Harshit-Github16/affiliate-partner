import { ROLES } from '@/lib/constants';
import { ConflictError, NotFoundError, ValidationError } from '@/lib/errors';
import { handleApiError, successResponse } from '@/lib/api-response';
import { connectDB } from '@/lib/mongodb';
import { requireAuth } from '@/middleware/auth';
import { CompanyRegistrationRequest, Company, User } from '@/models';
import { createCompanyWithAdmin } from '@/services/admin.service';
import { createCompanySchema } from '@/validators/company.validator';

export async function POST(req, context) {
  try {
    const { user } = await requireAuth(req, { roles: [ROLES.SUPER_ADMIN] });
    const { id } = await context.params;
    const input = createCompanySchema.parse(await req.json());
    if (!input.sendInviteOnly && !input.adminPassword) throw new ValidationError('Provide an admin password or select the invitation option');
    await connectDB();
    const existingRequest = await CompanyRegistrationRequest.findById(id).lean();
    if (!existingRequest) throw new NotFoundError('Registration request not found');
    if (existingRequest.status !== 'approved' || existingRequest.setupCompanyId || existingRequest.setupStartedAt) throw new ConflictError('This request is not available for setup or setup has already started');
    if (await Company.exists({ businessEmail: input.businessEmail })) throw new ConflictError('A company with this business email already exists. Check Companies before creating another.');
    if (await User.exists({ email: input.adminEmail })) throw new ConflictError('A user with this admin email already exists');
    const request = await CompanyRegistrationRequest.findOneAndUpdate({ _id: id, status: 'approved', setupCompanyId: null, setupStartedAt: null }, { $set: { setupStartedAt: new Date() } }, { new: true });
    if (!request) throw new ConflictError('Company setup has already started');
    // Do not retry automatically after an error: provisioning can have partially completed.
    let result;
    try {
      result = await createCompanyWithAdmin(input, user, { userAgent: req.headers.get('user-agent') || '' });
    } catch {
      throw new ConflictError('Setup could not be completed. Check Companies and admin accounts for a partial setup before retrying.');
    }
    request.setupCompanyId = result.company._id;
    await request.save();
    return successResponse(result, 'Company and admin account created', 201);
  } catch (error) { return handleApiError(error); }
}
