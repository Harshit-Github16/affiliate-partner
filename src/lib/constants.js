export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  COMPANY_ADMIN: 'company_admin',
  AFFILIATE: 'affiliate',
};

export const USER_STATUS = {
  ACTIVE: 'active',
  PENDING_VERIFICATION: 'pending_verification',
  PENDING_INVITE: 'pending_invite',
  SUSPENDED: 'suspended',
};

export const COMPANY_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
};

export const PARTNERSHIP_STATUS = {
  PENDING_SETUP: 'pending_setup',
  PENDING_ACCEPTANCE: 'pending_acceptance',
  ACTIVE: 'active',
  PAUSED: 'paused',
  TERMINATED: 'terminated',
};

export const APPLICATION_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

export const COMMISSION_TYPE = {
  PERCENTAGE: 'percentage',
  FIXED: 'fixed',
};

export const COMMISSION_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  AVAILABLE: 'available',
  PROCESSING: 'processing',
  PAID: 'paid',
  REVERSED: 'reversed',
  REJECTED: 'rejected',
};

export const CONVERSION_EVENT_TYPES = {
  PURCHASE: 'purchase',
  RENEWAL: 'renewal',
  REFUND: 'refund',
  CANCELLATION: 'cancellation',
};

export const PAYOUT_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  PROCESSING: 'processing',
  PAID: 'paid',
  FAILED: 'failed',
  REJECTED: 'rejected',
};

export const ATTRIBUTION_MODELS = {
  FIRST_CLICK: 'first_click',
  LAST_CLICK: 'last_click',
};

export const CODE_PRIORITY_POLICIES = {
  MANUAL_OVER_LINK: 'manual_over_link',
  LINK_OVER_MANUAL: 'link_over_manual',
};

export const CURRENCIES = {
  INR: { code: 'INR', symbol: '₹', minorUnit: 100 },
  USD: { code: 'USD', symbol: '$', minorUnit: 100 },
  EUR: { code: 'EUR', symbol: '€', minorUnit: 100 },
  GBP: { code: 'GBP', symbol: '£', minorUnit: 100 },
};

export const DEFAULT_ATTRIBUTION_WINDOW_DAYS = 30;
export const DEFAULT_MIN_PAYOUT_MINOR = 50000; // ₹500.00 / $500.00
export const SESSION_COOKIE_NAME = 'gp_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
export const S2S_MAX_TIMESTAMP_DRIFT_SECONDS = 300; // 5 minutes

export const PARTNER_CATEGORIES = [
  'Finance & SaaS',
  'Stock Trading & Investing',
  'FinTech & Crypto',
  'EdTech & Courses',
  'SaaS & Developer Tools',
  'B2B Software',
  'Marketing & Growth',
  'Personal Finance',
  'E-commerce & D2C',
  'Business & Productivity',
  'Tech & Reviews',
  'Other',
];

export const COMPANY_CATEGORIES = [
  'SaaS',
  'FinTech & Trading',
  'Wealth & Investing',
  'EdTech & Upskilling',
  'Developer Tools',
  'E-commerce & D2C',
  'Marketing & Analytics',
  'B2B Software',
  'Healthcare',
  'Other',
];
