import { z } from 'zod';

export const directAddAffiliateSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  mobile: z.string().trim().min(7).max(20).optional().or(z.literal('')),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must include 1 uppercase letter')
    .regex(/[0-9]/, 'Password must include 1 number')
    .optional()
    .or(z.literal('')),
  affiliateType: z.enum(['affiliate', 'influencer', 'creator']).default('affiliate'),
  commissionType: z.enum(['percentage', 'fixed']),
  commissionValue: z.number().int().min(1, 'Commission value must be positive'),
  promoCode: z
    .string()
    .trim()
    .min(3, 'Promo code must be at least 3 characters')
    .max(32)
    .regex(/^[A-Za-z0-9_-]+$/, 'Promo code may only contain letters, numbers, - and _')
    .toUpperCase(),
  notes: z.string().trim().max(1000).optional().default(''),
});

export const applyToCompanySchema = z.object({
  companyId: z.string().min(1, 'Company ID is required'),
  pitch: z.string().trim().max(2000).optional().default(''),
  promotionalChannels: z.string().trim().max(500).optional().default(''),
});

export const reviewApplicationSchema = z.object({
  action: z.enum(['approve', 'reject']),
  rejectionReason: z.string().trim().max(500).optional().default(''),
  commissionType: z.enum(['percentage', 'fixed']).optional(),
  commissionValue: z.number().int().min(1).optional(),
  promoCode: z
    .string()
    .trim()
    .min(3)
    .max(32)
    .regex(/^[A-Za-z0-9_-]+$/)
    .toUpperCase()
    .optional(),
});

export const setupPartnershipSchema = z.object({
  commissionType: z.enum(['percentage', 'fixed']),
  commissionValue: z.number().int().min(1),
  renewalCommissionType: z.enum(['percentage', 'fixed']).optional().nullable(),
  renewalCommissionValue: z.number().int().min(0).optional().nullable(),
  promoCode: z
    .string()
    .trim()
    .min(3)
    .max(32)
    .regex(/^[A-Za-z0-9_-]+$/)
    .toUpperCase(),
  expiresAt: z.string().datetime().optional().nullable(),
});

export const updateAffiliateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  mobile: z.string().trim().max(20).optional(),
  affiliateType: z.enum(['affiliate', 'influencer', 'creator']).optional(),
  category: z.string().trim().max(80).optional(),
  bio: z.string().trim().max(1500).optional(),
  website: z.string().trim().max(300).optional(),
  profileImage: z.string().trim().max(500).optional(),
  socialLinks: z
    .object({
      instagram: z.string().trim().max(300).optional().default(''),
      youtube: z.string().trim().max(300).optional().default(''),
      twitter: z.string().trim().max(300).optional().default(''),
      linkedin: z.string().trim().max(300).optional().default(''), })
    .optional(),
});

export const updateAffiliatePayoutDetailsSchema = z
  .object({
    method: z.enum(['india', 'international']).default('india'),
    accountHolderName: z.string().trim().min(2, 'Account holder name is required').max(120),
    bankAccountNumber: z.string().trim().max(34).optional().default(''),
    ifsc: z.string().trim().max(20).toUpperCase().optional().default(''),
    upiId: z.string().trim().max(100).optional().default(''),
    pan: z.string().trim().max(20).toUpperCase().optional().default(''),
    bankCountry: z.string().trim().max(80).optional().default(''),
    bankName: z.string().trim().max(140).optional().default(''),
    swiftCode: z.string().trim().max(11).toUpperCase().optional().default(''),
    currency: z.string().trim().max(3).toUpperCase().optional().default(''), })
  .refine(
    (data) =>
      data.method === 'international'
        ? data.bankCountry.length >= 2 && data.bankName.length >= 2 && /^[A-Z0-9]{6,34}$/.test(data.bankAccountNumber.replace(/\s/g, '').toUpperCase()) && /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(data.swiftCode) && /^[A-Z]{3}$/.test(data.currency)
        : (data.bankAccountNumber.length >= 6 && data.ifsc.length >= 4) || data.upiId.includes('@'),
    {
      message: 'Enter valid bank details, including country, currency and SWIFT/BIC for international transfers.',
      path: ['bankAccountNumber'], }
  );
