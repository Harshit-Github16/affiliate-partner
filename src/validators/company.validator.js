import { z } from 'zod';
import {
  ATTRIBUTION_MODELS,
  CODE_PRIORITY_POLICIES,
  COMPANY_STATUS,
} from '@/lib/constants';

// Company admins choose their own password through their email invitation.
export const createCompanySchema = z.preprocess((value) =>
  value && typeof value === 'object'
    ? { ...value, sendInviteOnly: true, adminPassword: undefined }
    : value, z.object({
  name: z.string().trim().min(2, 'Company name is required').max(140),
  website: z.string().trim().url('Valid company website URL is required'),
  businessEmail: z.string().trim().email('Valid business email is required').toLowerCase(),
  contactPerson: z.string().trim().min(2, 'Contact person is required').max(120),
  mobile: z.string().trim().min(7, 'Valid mobile number is required').max(20),
  category: z.string().trim().min(2, 'Business category is required').max(80),
  description: z.string().trim().max(2000).optional().default(''),
  logoUrl: z.string().trim().max(500).optional().default(''),
  isPublic: z.boolean().optional().default(false),
  attributionWindowDays: z.number().int().min(1).max(365).optional().default(30),
  adminName: z.string().trim().min(2).max(120).optional(),
  adminEmail: z.string().trim().email('Valid Company Admin email is required').toLowerCase(),
  adminPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must include an uppercase letter')
    .regex(/[0-9]/, 'Password must include a number')
    .optional()
    .or(z.literal('')),
  sendInviteOnly: z.boolean().optional().default(false),
}));

export const updateCompanySchema = z.object({
  name: z.string().trim().min(2).max(140).optional(),
  website: z.string().trim().url().optional(),
  businessEmail: z.string().trim().email().toLowerCase().optional(),
  contactPerson: z.string().trim().min(2).max(120).optional(),
  mobile: z.string().trim().min(7).max(20).optional(),
  category: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(2000).optional(),
  logoUrl: z.string().trim().max(500).optional(),
  isPublic: z.boolean().optional(),
  status: z.enum(Object.values(COMPANY_STATUS)).optional(),
});

export const updateCompanySettingsSchema = z.object({
  publicProfile: z.object({
    benefits: z.array(z.string().trim().min(1).max(180)).max(12),
    plans: z.array(z.object({ name: z.string().trim().min(1).max(100), price: z.string().trim().max(100), details: z.string().trim().max(500) })).max(12),
  }).optional(),
  name: z.string().trim().min(2).max(140).optional(),
  website: z.string().trim().url().optional(),
  description: z.string().trim().max(2000).optional(),
  logoUrl: z.string().trim().max(500).optional(),
  category: z.string().trim().min(2).max(80).optional(),
  settings: z
    .object({
      attributionWindowDays: z.number().int().min(1).max(365).optional(),
      attributionModel: z.enum(Object.values(ATTRIBUTION_MODELS)).optional(),
      codePriority: z.enum(Object.values(CODE_PRIORITY_POLICIES)).optional(),
      defaultCurrency: z.string().trim().min(3).max(3).toUpperCase().optional(),
      minPayoutMinor: z.number().int().min(0).optional(),
      commissionHoldDays: z.number().int().min(0).max(180).optional(),
      taxTdsEnabled: z.boolean().optional(),
      taxTdsRateBps: z.number().int().min(0).max(3000).optional(),
      autoApproveApplications: z.boolean().optional(),
      allowRenewalCommissions: z.boolean().optional(), })
    .optional(),
});

export const createProgramSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional().default(''),
  planId: z.string().trim().max(80).optional().nullable(),
  commissionType: z.enum(['percentage', 'fixed']),
  commissionValue: z.number().int().min(0),
  renewalCommissionType: z.enum(['percentage', 'fixed']).optional().nullable(),
  renewalCommissionValue: z.number().int().min(0).optional().nullable(),
  eligibleEvents: z.array(z.enum(['purchase', 'renewal'])).min(1).default(['purchase', 'renewal']),
  isDefault: z.boolean().optional().default(false),
});
