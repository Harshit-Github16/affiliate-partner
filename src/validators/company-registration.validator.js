import { z } from 'zod';

export const companyRegistrationRequestSchema = z.object({
  companyName: z.string().trim().min(2, 'Company name is required').max(140),
  website: z.string().trim().url('Enter a valid website URL'),
  businessEmail: z.string().trim().email('Enter a valid business email').toLowerCase(),
  contactPerson: z.string().trim().min(2, 'Contact person is required').max(120),
  mobile: z.string().trim().min(7, 'Enter a valid mobile number').max(24),
  category: z.string().trim().min(2, 'Business category is required').max(80),
  expectedPartners: z.string().trim().max(40).optional().default(''),
  message: z.string().trim().max(2000).optional().default(''),
});

export const reviewCompanyRegistrationRequestSchema = z.object({
  status: z.enum(['new', 'reviewing', 'approved', 'rejected']),
  adminNotes: z.string().trim().max(2000).optional().default(''),
});
