import { createHmac, randomInt } from 'node:crypto';
import { Types } from 'mongoose';
import { CompanyRegistrationRequest, User } from '@/models';
import { ROLES, USER_STATUS } from '@/lib/constants';
import { safeCompare } from '@/lib/crypto';
import { ValidationError } from '@/lib/errors';
import { enqueueEmailJob } from '@/jobs/queues';

function otpHash(id, otp) {
  if (!process.env.AUTH_SECRET) throw new Error('AUTH_SECRET is required for verification');
  return createHmac('sha256', process.env.AUTH_SECRET).update(`${id}:${otp}`).digest('hex');
}

export async function createPendingCompanyRequest(input, ipAddress) {
  if (!process.env.AUTH_SECRET) throw new Error('AUTH_SECRET is required for verification');
  const id = new Types.ObjectId();
  const otp = String(randomInt(0, 1000000)).padStart(6, '0');
  const request = await CompanyRegistrationRequest.create({ ...input, _id: id, ipAddress, status: 'pending_verification', verificationOtpHash: otpHash(id, otp), verificationOtpExpiresAt: new Date(Date.now() + 10 * 60 * 1000), verificationOtpAttempts: 0 });
  const delivery = await enqueueEmailJob({ to: request.businessEmail, subject: 'Verify your GrowPartner company request', text: `Your verification code is ${otp}. It expires in 10 minutes. Your request will only be submitted for review after verification.` });
  return { requestId: String(id), emailDelivery: delivery.delivered ? 'sent' : delivery.queued ? 'queued' : 'unavailable', ...(process.env.NODE_ENV === 'test' ? { testOtp: otp } : {}) };
}

export async function verifyCompanyRequest(requestId, otp) {
  if (!Types.ObjectId.isValid(requestId)) throw new ValidationError('Invalid or expired verification code');
  const candidate = await CompanyRegistrationRequest.findOneAndUpdate({ _id: requestId, status: 'pending_verification', verificationOtpExpiresAt: { $gt: new Date() }, verificationOtpAttempts: { $lt: 5 } }, { $inc: { verificationOtpAttempts: 1 } }, { new: true }).select('+verificationOtpHash');
  if (!candidate || !safeCompare(candidate.verificationOtpHash, otpHash(requestId, otp))) throw new ValidationError('Invalid or expired verification code');
  const request = await CompanyRegistrationRequest.findOneAndUpdate({ _id: requestId, status: 'pending_verification', verificationOtpHash: candidate.verificationOtpHash }, { $set: { status: 'new', emailVerifiedAt: new Date() }, $unset: { verificationOtpHash: 1, verificationOtpExpiresAt: 1 } }, { new: true }).lean();
  if (!request) throw new ValidationError('Invalid or already used verification code');
  const admins = await User.find({ role: ROLES.SUPER_ADMIN, status: USER_STATUS.ACTIVE }).select('email').lean();
  const recipients = [...new Set([...admins.map((admin) => admin.email), process.env.ADMIN_NOTIFICATION_EMAIL].filter(Boolean))];
  for (const to of recipients) await enqueueEmailJob({ to, subject: 'New GrowPartner company registration request', text: `Company: ${request.companyName}\nContact: ${request.contactPerson}\nEmail: ${request.businessEmail}\nMobile: ${request.mobile}\nWebsite: ${request.website}\nCategory: ${request.category}\n${request.message || ''}` });
  return { verified: true };
}
