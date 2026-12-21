import { z } from 'zod';

export const createCommissionRuleSchema = z.object({
  name: z.string().trim().min(2).max(120),
  partnershipId: z.string().optional().nullable(),
  programId: z.string().optional().nullable(),
  planId: z.string().trim().max(80).optional().nullable(),
  eventType: z.enum(['purchase', 'renewal', 'all']).default('all'),
  commissionType: z.enum(['percentage', 'fixed']),
  commissionValue: z.number().int().min(1),
  priority: z.number().int().min(1).max(1000).default(10),
});

export const createCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3)
    .max(32)
    .regex(/^[A-Za-z0-9_-]+$/)
    .toUpperCase(),
  description: z.string().trim().max(500).optional().default(''),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.number().int().min(1),
  expiresAt: z.string().datetime().optional().nullable(),
  usageLimit: z.number().int().min(1).optional().nullable(),
  planRestrictions: z.array(z.string().trim()).optional().default([]),
  assignedAffiliateUserId: z.string().optional().nullable(),
});

export const requestPayoutSchema = z.object({
  companyId: z.string().min(1, 'Company ID is required'),
  amountMinor: z.number().int().positive().optional(),
  notes: z.string().trim().max(500).optional().default(''),
  idempotencyKey: z.string().trim().min(8).max(120).optional(),
});

export const updatePayoutStatusSchema = z.object({
  action: z.enum(['approve', 'reject', 'mark_processing', 'mark_paid', 'mark_failed']),
  rejectionReason: z.string().trim().max(500).optional().default(''),
  failureReason: z.string().trim().max(500).optional().default(''),
  paymentMethod: z.enum(['bank_transfer', 'upi', 'manual']).optional(),
  paymentReference: z.string().trim().max(150).optional(),
  notes: z.string().trim().max(500).optional().default(''),
});
