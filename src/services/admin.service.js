import {
  COMMISSION_STATUS,
  COMPANY_STATUS,
  PAYOUT_STATUS,
  ROLES,
  USER_STATUS,
} from '@/lib/constants';
import { hashPassword } from '@/lib/auth';
import { generateToken, sha256 } from '@/lib/crypto';
import { getPublicAppUrl } from '@/lib/app-url';
import { ConflictError, NotFoundError, ValidationError } from '@/lib/errors';
import { connectDB } from '@/lib/mongodb';
import { revokeAllUserSessions } from '@/lib/session';
import { enqueueEmailJob } from '@/jobs/queues';
import { buildPaginationMeta, escapeRegex } from '@/utils/pagination';
import {
  AffiliateProfile,
  ApiKey,
  AuditLog,
  CommissionLedger,
  Company,
  CompanyProgram,
  Conversion,
  Customer,
  IntegrationLog,
  Partnership,
  PayoutRequest,
  AuthToken,
  User,
} from '@/models';
import { recordAuditLog } from './audit.service';
import { formatApiKeyForAuthorizedOwner, provisionApiKeyForCompany } from './integration.service';
import { issueAccountInvite, issueEmailVerification } from './auth.service';

function slugify(name) {
  return String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60);
}

export async function getSuperAdminDashboard() {
  await connectDB();

  const [
    totalCompanies,
    activeCompanies,
    suspendedCompanies,
    totalAffiliates,
    totalInfluencers,
    totalCustomers,
    totalConversions,
    commissionAgg,
    pendingPayoutsAgg,
    completedPayoutsAgg,
    monthlyConversions,
  ] = await Promise.all([
    Company.countDocuments(),
    Company.countDocuments({ status: COMPANY_STATUS.ACTIVE }),
    Company.countDocuments({ status: COMPANY_STATUS.SUSPENDED }),
    User.countDocuments({ role: ROLES.AFFILIATE }),
    AffiliateProfile.countDocuments({ affiliateType: { $in: ['influencer', 'creator'] } }),
    Customer.countDocuments(),
    Conversion.countDocuments({ eventType: { $in: ['purchase', 'renewal'] }, paymentStatus: 'paid' }),
    CommissionLedger.aggregate([
      {
        $match: {
          entryType: { $in: ['commission_credit', 'renewal_credit'] },
          status: { $ne: COMMISSION_STATUS.REVERSED }, }, },
      { $group: { _id: null, total: { $sum: '$amountMinor' } } },
    ]),
    PayoutRequest.aggregate([
      { $match: { status: { $in: [PAYOUT_STATUS.PENDING, PAYOUT_STATUS.APPROVED, PAYOUT_STATUS.PROCESSING] } } },
      { $group: { _id: null, total: { $sum: '$requestedAmountMinor' }, count: { $sum: 1 } } },
    ]),
    PayoutRequest.aggregate([
      { $match: { status: PAYOUT_STATUS.PAID } },
      { $group: { _id: null, total: { $sum: '$requestedAmountMinor' }, count: { $sum: 1 } } },
    ]),
    Conversion.aggregate([
      {
        $match: {
          eventType: { $in: ['purchase', 'renewal'] },
          paymentStatus: 'paid',
          occurredAt: { $gte: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) }, }, },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$occurredAt' } },
          conversions: { $sum: 1 },
          revenueMinor: { $sum: '$amountMinor' }, }, },
      { $sort: { _id: 1 } },
    ]),
  ]);

  return {
    stats: {
      totalCompanies,
      activeCompanies,
      suspendedCompanies,
      totalAffiliates,
      totalInfluencers,
      totalCustomers,
      totalConversions,
      totalCommissionGeneratedMinor: commissionAgg[0]?.total || 0,
      pendingPayoutsMinor: pendingPayoutsAgg[0]?.total || 0,
      pendingPayoutsCount: pendingPayoutsAgg[0]?.count || 0,
      completedPayoutsMinor: completedPayoutsAgg[0]?.total || 0,
      completedPayoutsCount: completedPayoutsAgg[0]?.count || 0, },
    charts: {
      monthlyPerformance: monthlyConversions.map((m) => ({
        month: m._id,
        conversions: m.conversions,
        revenueMinor: m.revenueMinor, })), }, };
}

export async function createCompanyWithAdmin(input, actor, meta = {}) {
  await connectDB();
  if (!process.env.AUTH_SECRET) throw new Error('AUTH_SECRET is required for email OTP verification');

  const existingAdmin = await User.findOne({ email: input.adminEmail }).lean();
  if (existingAdmin) {
    throw new ConflictError('A user with the specified Company Admin email already exists'); }

  let slug = slugify(input.name) || `company-${Date.now()}`;
  const existingSlug = await Company.findOne({ slug }).lean();
  if (existingSlug) {
    slug = `${slug}-${Math.floor(1000 + Math.random() * 9000)}`; }

  const company = await Company.create({
    name: input.name,
    slug,
    website: input.website,
    businessEmail: input.businessEmail,
    contactPerson: input.contactPerson,
    mobile: input.mobile,
    category: input.category,
    description: input.description || '',
    logoUrl: input.logoUrl || '',
    isPublic: input.isPublic,
    settings: { attributionWindowDays: input.attributionWindowDays ?? 30 },
    status: COMPANY_STATUS.INACTIVE,
    onboardingVerificationPending: true,
    createdBy: actor._id, });

  const hasPassword = false;
  const passwordHash = hasPassword ? await hashPassword(input.adminPassword) : null;

  const adminUser = await User.create({
    name: input.adminName || input.contactPerson,
    email: input.adminEmail,
    mobile: input.mobile,
    passwordHash,
    role: ROLES.COMPANY_ADMIN,
    companyId: company._id,
    status: hasPassword ? USER_STATUS.PENDING_VERIFICATION : USER_STATUS.PENDING_INVITE,
    emailVerifiedAt: null, });

  // Create default program (20% standard commission)
  await CompanyProgram.create({
    companyId: company._id,
    name: `${company.name} Standard Partner Program`,
    description: 'Default affiliate commission program',
    commissionType: 'percentage',
    commissionValue: 2000, // 20.00%
    renewalCommissionType: 'percentage',
    renewalCommissionValue: 1000, // 10.00%
    isDefault: true,
    isActive: true, });

  const { apiKey, rawSecretKey } = await provisionApiKeyForCompany({
    companyId: company._id,
    userId: actor._id,
    name: 'Default Production Key', });

  let inviteToken = null;
  let inviteUrl = null;
  const verification = hasPassword ? await issueEmailVerification(adminUser) : null;
  let emailDelivery = verification?.delivery || null;
  let inviteOtp = null;
  if (!hasPassword) {
    const invite = await issueAccountInvite({ user: adminUser, type: 'company_admin_invite', metadata: { companyId: String(company._id) }, subject: `Welcome to GrowPartner — Set up ${company.name}` });
    inviteToken = invite.token;
    inviteUrl = invite.inviteUrl;
    inviteOtp = invite.otp;
    emailDelivery = invite.delivery;
  }

  await recordAuditLog({
    actorUserId: actor._id,
    actorRole: actor.role,
    companyId: company._id,
    action: 'company.created',
    resourceType: 'Company',
    resourceId: company._id,
    details: {
      companyName: company.name,
      adminEmail: adminUser.email,
      isPublic: company.isPublic,
    },
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent, });

  return {
    company,
    companyAdmin: {
      id: String(adminUser._id),
      name: adminUser.name,
      email: adminUser.email,
      status: adminUser.status, },
    apiKey,
    rawSecretKey,
    emailDelivery: emailDelivery?.delivered ? 'sent' : emailDelivery?.queued ? 'queued' : 'unavailable',
    ...(process.env.NODE_ENV === 'test' && verification ? { testVerificationToken: verification.token, testVerificationOtp: verification.otp } : {}),
    ...(process.env.NODE_ENV === 'test' && inviteOtp ? { testInviteOtp: inviteOtp } : {}),
    ...(process.env.NODE_ENV !== 'production' && inviteToken
      ? { devInviteToken: inviteToken, devInviteUrl: inviteUrl }
      : {}), };
}

export async function listCompaniesAdmin({ page, limit, skip, search, status }) {
  await connectDB();
  const filter = {};
  if (status) filter.status = status;
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: regex }, { category: regex }, { businessEmail: regex }]; }

  const [companies, total] = await Promise.all([
    Company.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Company.countDocuments(filter),
  ]);

  const companyIds = companies.map((c) => c._id);
  const [partnershipCounts, conversionAgg, adminUsers] = await Promise.all([
    Partnership.aggregate([
      { $match: { companyId: { $in: companyIds } } },
      { $group: { _id: '$companyId', count: { $sum: 1 } } },
    ]),
    Conversion.aggregate([
      { $match: { companyId: { $in: companyIds }, paymentStatus: 'paid' } },
      { $group: { _id: '$companyId', count: { $sum: 1 }, revenueMinor: { $sum: '$amountMinor' } } },
    ]),
    User.find({ companyId: { $in: companyIds }, role: ROLES.COMPANY_ADMIN })
      .select('name email status companyId lastLoginAt')
      .lean(),
  ]);

  const pMap = Object.fromEntries(partnershipCounts.map((x) => [String(x._id), x.count]));
  const cMap = Object.fromEntries(conversionAgg.map((x) => [String(x._id), x]));
  const aMap = new Map();
  adminUsers.forEach((u) => {
    const k = String(u.companyId);
    if (!aMap.has(k)) aMap.set(k, []);
    aMap.get(k).push(u); });

  const items = companies.map((c) => ({
    ...c,
    affiliatesCount: pMap[String(c._id)] || 0,
    conversionsCount: cMap[String(c._id)]?.count || 0,
    revenueMinor: cMap[String(c._id)]?.revenueMinor || 0,
    admins: aMap.get(String(c._id)) || [], }));

  return { items, pagination: buildPaginationMeta({ total, page, limit }) };
}

export async function getCompanyDetailsAdmin(companyId) {
  await connectDB();
  const company = await Company.findById(companyId).lean();
  if (!company) throw new NotFoundError('Company not found');

  const [admins, programs, apiKeys, partnerships, conversions, commissionAgg, payouts, recentLogs] =
    await Promise.all([
      User.find({ companyId, role: ROLES.COMPANY_ADMIN })
        .select('name email mobile status lastLoginAt mfaEnabled createdAt')
        .lean(),
      CompanyProgram.find({ companyId }).lean(),
      ApiKey.find({ companyId }).select('+secretKeyEncrypted').sort({ createdAt: -1 }).lean(),
      Partnership.find({ companyId })
        .populate('affiliateUserId', 'name email status')
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      Conversion.find({ companyId }).sort({ occurredAt: -1 }).limit(50).lean(),
      CommissionLedger.aggregate([
        { $match: { companyId: company._id } },
        { $group: { _id: '$status', totalMinor: { $sum: '$amountMinor' } } },
      ]),
      PayoutRequest.find({ companyId }).sort({ createdAt: -1 }).limit(20).lean(),
      IntegrationLog.find({ companyId }).sort({ createdAt: -1 }).limit(20).lean(),
    ]);

  return {
    company,
    admins,
    programs,
    apiKeys: apiKeys.map(formatApiKeyForAuthorizedOwner),
    partnerships,
    conversions,
    commissionSummary: Object.fromEntries(commissionAgg.map((x) => [x._id, x.totalMinor])),
    payouts,
    integrationLogs: recentLogs, };
}

export async function updateCompanyAdmin(companyId, updates, actor, meta = {}) {
  await connectDB();
  const company = await Company.findById(companyId);
  if (!company) throw new NotFoundError('Company not found');
  if (updates.status === COMPANY_STATUS.ACTIVE && company.onboardingVerificationPending) throw new ValidationError('Company admin must verify email with OTP before activation');

  const prevStatus = company.status;
  Object.assign(company, updates);
  await company.save();

  if (updates.status === COMPANY_STATUS.SUSPENDED && prevStatus !== COMPANY_STATUS.SUSPENDED) {
    const companyAdmins = await User.find({ companyId: company._id, role: ROLES.COMPANY_ADMIN }).select('_id');
    await Promise.all(companyAdmins.map((u) => revokeAllUserSessions(u._id))); }

  await recordAuditLog({
    actorUserId: actor._id,
    actorRole: actor.role,
    companyId: company._id,
    action: updates.status && updates.status !== prevStatus ? `company.status_${updates.status}` : 'company.updated',
    resourceType: 'Company',
    resourceId: company._id,
    details: { prevStatus, newStatus: company.status, updates },
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent, });

  return company;
}

export async function resetCompanyAdminAccess(companyId, adminUserId, actor, meta = {}) {
  await connectDB();
  const adminUser = await User.findOne({
    _id: adminUserId,
    companyId,
    role: ROLES.COMPANY_ADMIN, });
  if (!adminUser) throw new NotFoundError('Company Admin not found');

  await revokeAllUserSessions(adminUser._id);
  const rawToken = generateToken(24);
  await AuthToken.create({
    tokenHash: sha256(rawToken),
    type: 'password_reset',
    userId: adminUser._id,
    email: adminUser.email,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), });

  const appUrl = getPublicAppUrl();
  const resetUrl = `${appUrl}/reset-password?token=${rawToken}`;
  await enqueueEmailJob({
    to: adminUser.email,
    subject: 'GrowPartner Company Admin Access Reset',
    html: `<p>Your access was reset by a Super Admin. Set a new password: <a href="${resetUrl}">${resetUrl}</a></p>`,
    text: `Set a new password: ${resetUrl}`, });

  await recordAuditLog({
    actorUserId: actor._id,
    actorRole: actor.role,
    companyId,
    action: 'company_admin.access_reset',
    resourceType: 'User',
    resourceId: adminUser._id,
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent, });

  return {
    resetInitiated: true,
    ...(process.env.NODE_ENV !== 'production' ? { devResetToken: rawToken } : {}), };
}

export async function listAffiliatesAdmin({ page, limit, skip, search, status, affiliateType }) {
  await connectDB();
  const userFilter = { role: ROLES.AFFILIATE };
  if (status) userFilter.status = status;
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    userFilter.$or = [{ name: regex }, { email: regex }]; }

  if (affiliateType) {
    const matchingProfiles = await AffiliateProfile.find({ affiliateType }).select('userId').lean();
    userFilter._id = { $in: matchingProfiles.map((p) => p.userId) }; }

  const [users, total] = await Promise.all([
    User.find(userFilter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(userFilter),
  ]);

  const userIds = users.map((u) => u._id);
  const [profiles, partnershipCounts, earningsAgg] = await Promise.all([
    AffiliateProfile.find({ userId: { $in: userIds } }).lean(),
    Partnership.aggregate([
      { $match: { affiliateUserId: { $in: userIds } } },
      { $group: { _id: '$affiliateUserId', count: { $sum: 1 } } },
    ]),
    CommissionLedger.aggregate([
      {
        $match: {
          affiliateUserId: { $in: userIds },
          entryType: { $in: ['commission_credit', 'renewal_credit'] },
          status: { $ne: COMMISSION_STATUS.REVERSED }, }, },
      { $group: { _id: '$affiliateUserId', totalMinor: { $sum: '$amountMinor' } } },
    ]),
  ]);

  const profileMap = Object.fromEntries(profiles.map((p) => [String(p.userId), p]));
  const pCountMap = Object.fromEntries(partnershipCounts.map((p) => [String(p._id), p.count]));
  const eMap = Object.fromEntries(earningsAgg.map((e) => [String(e._id), e.totalMinor]));

  const items = users.map((u) => ({
    ...u,
    profile: profileMap[String(u._id)] || null,
    partnershipsCount: pCountMap[String(u._id)] || 0,
    totalEarningsMinor: eMap[String(u._id)] || 0, }));

  return { items, pagination: buildPaginationMeta({ total, page, limit }) };
}

export async function getAffiliateDetailsAdmin(affiliateUserId) {
  await connectDB();
  const user = await User.findOne({ _id: affiliateUserId, role: ROLES.AFFILIATE }).lean();
  if (!user) throw new NotFoundError('Affiliate user not found');

  const [profile, partnerships, customersCount, conversions, ledgerAgg] = await Promise.all([
    AffiliateProfile.findOne({ userId: affiliateUserId }).lean(),
    Partnership.find({ affiliateUserId }).populate('companyId', 'name slug status').lean(),
    Customer.countDocuments({ affiliateUserId }),
    Conversion.find({ affiliateUserId }).populate('companyId', 'name').sort({ occurredAt: -1 }).limit(30).lean(),
    CommissionLedger.aggregate([
      { $match: { affiliateUserId: user._id } },
      { $group: { _id: '$status', totalMinor: { $sum: '$amountMinor' } } },
    ]),
  ]);

  return {
    user,
    profile,
    partnerships,
    customersCount,
    conversions,
    earningsSummary: Object.fromEntries(ledgerAgg.map((x) => [x._id, x.totalMinor])), };
}

export async function updateAffiliateStatusAdmin(affiliateUserId, { status, fraudNotes }, actor, meta = {}) {
  await connectDB();
  if (![USER_STATUS.ACTIVE, USER_STATUS.SUSPENDED].includes(status)) {
    throw new ValidationError('Invalid target status'); }
  const user = await User.findOne({ _id: affiliateUserId, role: ROLES.AFFILIATE });
  if (!user) throw new NotFoundError('Affiliate not found');

  user.status = status;
  await user.save();

  if (status === USER_STATUS.SUSPENDED) {
    await revokeAllUserSessions(user._id);
    if (fraudNotes) {
      await AffiliateProfile.updateOne(
        { userId: user._id },
        { $set: { fraudNotes }, $inc: { fraudFlagsCount: 1 } }
      ); } }

  await recordAuditLog({
    actorUserId: actor._id,
    actorRole: actor.role,
    action: `affiliate.status_${status}`,
    resourceType: 'User',
    resourceId: user._id,
    details: { fraudNotes },
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent, });

  return user;
}
