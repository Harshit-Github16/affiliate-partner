import {
  APPLICATION_STATUS,
  COMMISSION_STATUS,
  COMPANY_STATUS,
  PARTNERSHIP_STATUS,
  ROLES,
} from '@/lib/constants';
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from '@/lib/errors';
import { connectDB } from '@/lib/mongodb';
import { buildPaginationMeta, escapeRegex } from '@/utils/pagination';
import {
  AffiliateApplication,
  AffiliateProfile,
  CommissionLedger,
  Company,
  CompanyProgram,
  Conversion,
  Customer,
  Partnership,
  PayoutRequest,
  ReferralCode,
  User,
} from '@/models';
import { createNotification } from './notification.service';
import { enqueueEmailJob } from '@/jobs/queues';

export async function getAffiliateDashboard(affiliateUserId) {
  await connectDB();

  const convertedCustomerIds = await Conversion.distinct('customerId', { affiliateUserId });
  const customerScopeFilter = convertedCustomerIds.length
    ? { $or: [{ affiliateUserId }, { _id: { $in: convertedCustomerIds } }] }
    : { affiliateUserId };

  const [
    activePartnerships,
    totalReferrals,
    successfulConversions,
    ledgerEntries,
    monthlyEarnings,
    monthlyReferrals,
    companyPerformance,
    conversionBreakdown,
    recentCustomers,
  ] = await Promise.all([
    Partnership.countDocuments({ affiliateUserId, status: PARTNERSHIP_STATUS.ACTIVE }),
    Customer.countDocuments(customerScopeFilter),
    Conversion.countDocuments({
      affiliateUserId,
      eventType: { $in: ['purchase', 'renewal'] },
      paymentStatus: 'paid', }),
    CommissionLedger.find({ affiliateUserId }).lean(),
    CommissionLedger.aggregate([
      {
        $match: {
          affiliateUserId,
          entryType: { $in: ['commission_credit', 'renewal_credit'] },
          status: { $ne: COMMISSION_STATUS.REVERSED },
          createdAt: { $gte: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) }, }, },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          earningsMinor: { $sum: '$amountMinor' },
          count: { $sum: 1 }, }, },
      { $sort: { _id: 1 } },
    ]),
    Customer.aggregate([
      {
        $match: {
          ...customerScopeFilter,
          createdAt: { $gte: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) }, }, },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          referrals: { $sum: 1 }, }, },
      { $sort: { _id: 1 } },
    ]),
    CommissionLedger.aggregate([
      {
        $match: {
          affiliateUserId,
          entryType: { $in: ['commission_credit', 'renewal_credit'] },
          status: { $ne: COMMISSION_STATUS.REVERSED }, }, },
      {
        $group: {
          _id: '$companyId',
          earningsMinor: { $sum: '$amountMinor' },
          conversions: { $sum: 1 }, }, },
      {
        $lookup: {
          from: 'companies',
          localField: '_id',
          foreignField: '_id',
          as: 'company', }, },
      { $unwind: { path: '$company', preserveNullAndEmptyArrays: true } },
    ]),
    Conversion.aggregate([
      { $match: { affiliateUserId } },
      { $group: { _id: '$eventType', count: { $sum: 1 }, amountMinor: { $sum: '$amountMinor' } } },
    ]),
    Customer.find(customerScopeFilter)
      .select('name email externalCustomerId referralCode attributedAt totalConversions companyId currentPlan identitySource')
      .populate('companyId', 'name settings.defaultCurrency')
      .sort({ attributedAt: -1, _id: -1 })
      .limit(5)
      .lean(),
  ]);

  let availableBalanceMinor = 0;
  let pendingEarningsMinor = 0;
  let paidEarningsMinor = 0;
  let reversedMinor = 0;

  for (const e of ledgerEntries) {
    if (e.entryType === 'refund_reversal' || e.entryType === 'partial_refund_reversal') {
      reversedMinor += e.amountMinor;
      continue; }
    if (e.direction !== 'credit') continue;
    if (e.status === COMMISSION_STATUS.AVAILABLE && !e.payoutRequestId) {
      availableBalanceMinor += e.amountMinor; } else if (e.status === COMMISSION_STATUS.PENDING || e.status === COMMISSION_STATUS.APPROVED) {
      pendingEarningsMinor += e.amountMinor; } else if (e.status === COMMISSION_STATUS.PAID) {
      paidEarningsMinor += e.amountMinor; } }

  const totalEarningsMinor = availableBalanceMinor + pendingEarningsMinor + paidEarningsMinor;
  const conversionRate =
    totalReferrals > 0 ? Number(((successfulConversions / totalReferrals) * 100).toFixed(2)) : 0;

  const recentCustomerPurchases = recentCustomers.length ? await Conversion.aggregate([
    { $match: { affiliateUserId, customerId: { $in: recentCustomers.map((customer) => customer._id) }, eventType: { $in: ['purchase', 'renewal'] }, paymentStatus: 'paid' } },
    { $sort: { occurredAt: -1, _id: -1 } },
    { $group: { _id: '$customerId', purchase: { $first: { plan: '$plan', occurredAt: '$occurredAt', amountMinor: '$amountMinor', originalPriceMinor: '$originalPriceMinor', discountMinor: '$discountMinor', currency: '$currency', referralCode: '$referralCode', couponCode: '$couponCode' } } } },
  ]) : [];
  const recentPurchasesByCustomer = new Map(recentCustomerPurchases.map((entry) => [String(entry._id), entry.purchase]));

  return {
    recentCustomers: recentCustomers.map((customer) => {
      const latestPurchase = recentPurchasesByCustomer.get(String(customer._id)) || null;
      return {
        ...customer,
        referralCode: latestPurchase?.referralCode || latestPurchase?.couponCode || customer.referralCode,
        latestPurchase,
      };
    }),
    stats: {
      totalEarningsMinor,
      availableBalanceMinor,
      pendingEarningsMinor,
      paidEarningsMinor,
      reversedMinor,
      totalReferrals,
      successfulConversions,
      activePartnerships,
      conversionRate, },
    charts: {
      earningsOverTime: monthlyEarnings.map((m) => ({
        month: m._id,
        earningsMinor: m.earningsMinor, })),
      referralsOverTime: monthlyReferrals.map((m) => ({
        month: m._id,
        referrals: m.referrals, })),
      companyPerformance: companyPerformance.map((c) => ({
        companyName: c.company?.name || 'Unknown',
        earningsMinor: c.earningsMinor,
        conversions: c.conversions, })),
      conversionBreakdown: conversionBreakdown.map((b) => ({
        eventType: b._id,
        count: b.count,
        amountMinor: b.amountMinor, })), }, };
}

export async function exploreCompaniesForAffiliate(affiliateUserId, { page, limit, skip, search, category }) {
  await connectDB();
  const filter = { status: COMPANY_STATUS.ACTIVE, isPublic: true };
  if (category) filter.category = category;
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: regex }, { category: regex }, { description: regex }]; }

  const [companies, total] = await Promise.all([
    Company.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Company.countDocuments(filter),
  ]);

  const companyIds = companies.map((c) => c._id);
  const [programs, myApps, myPartnerships] = await Promise.all([
    CompanyProgram.find({ companyId: { $in: companyIds }, isActive: true }).lean(),
    AffiliateApplication.find({ companyId: { $in: companyIds }, affiliateUserId }).lean(),
    Partnership.find({ companyId: { $in: companyIds }, affiliateUserId }).lean(),
  ]);

  const progMap = new Map();
  programs.forEach((p) => {
    const k = String(p.companyId);
    if (!progMap.has(k) || p.isDefault) progMap.set(k, p); });
  const appMap = Object.fromEntries(myApps.map((a) => [String(a.companyId), a]));
  const partMap = Object.fromEntries(myPartnerships.map((p) => [String(p.companyId), p]));

  const items = companies.map((c) => ({
    ...c,
    defaultProgram: progMap.get(String(c._id)) || null,
    applicationStatus: appMap[String(c._id)]?.status || null,
    partnershipStatus: partMap[String(c._id)]?.status || null, }));

  return { items, pagination: buildPaginationMeta({ total, page, limit }) };
}

export async function applyToCompany({ affiliateUserId, input }) {
  await connectDB();
  const company = await Company.findById(input.companyId).lean();
  if (!company || company.status !== COMPANY_STATUS.ACTIVE || !company.isPublic) {
    throw new NotFoundError('Public active company not found'); }

  const profile = await AffiliateProfile.findOne({ userId: affiliateUserId }).lean();
  if (!profile) {
    throw new NotFoundError('Affiliate profile not found'); }

  const existingPartnership = await Partnership.findOne({
    companyId: company._id,
    affiliateUserId, }).lean();
  if (existingPartnership) {
    throw new ConflictError('You already have a partnership with this company'); }

  const existingApp = await AffiliateApplication.findOne({
    companyId: company._id,
    affiliateUserId,
    status: APPLICATION_STATUS.PENDING, }).lean();
  if (existingApp) {
    throw new ConflictError('You already have a pending application with this company'); }

  const application = await AffiliateApplication.create({
    companyId: company._id,
    affiliateUserId,
    affiliateProfileId: profile._id,
    pitch: input.pitch || '',
    promotionalChannels: input.promotionalChannels || '',
    status: APPLICATION_STATUS.PENDING, });

  const admins = await User.find({
    companyId: company._id,
    role: ROLES.COMPANY_ADMIN,
    status: 'active', }).select('_id email');

  await Promise.all(
    admins.map((admin) =>
      createNotification({
        userId: admin._id,
        companyId: company._id,
        type: 'new_application',
        title: 'New affiliate application',
        message: 'An affiliate applied to join your partner program.',
        link: '/company/applications', })
    )
  );

  await Promise.all(admins.map((admin) => enqueueEmailJob({
    to: admin.email, subject: 'New GrowPartner partner application',
    text: 'A partner has applied to your program. Sign in to your company workspace and open Applications to review it.',
  })));

  return application;
}

export async function listAffiliatePartnerships(affiliateUserId, { page, limit, skip }) {
  await connectDB();
  const filter = { affiliateUserId };
  const [partnerships, total] = await Promise.all([
    Partnership.find(filter)
      .populate('companyId', 'name slug website category logoUrl status settings')
      .populate('programId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Partnership.countDocuments(filter),
  ]);

  const pIds = partnerships.map((p) => p._id);
  const [codes, customerCounts, conversionAgg, earningsAgg] = await Promise.all([
    ReferralCode.find({ partnershipId: { $in: pIds } }).lean(),
    Customer.aggregate([
      { $match: { partnershipId: { $in: pIds } } },
      { $group: { _id: '$partnershipId', count: { $sum: 1 } } },
    ]),
    Conversion.aggregate([
      { $match: { partnershipId: { $in: pIds }, paymentStatus: 'paid' } },
      { $group: { _id: '$partnershipId', count: { $sum: 1 } } },
    ]),
    CommissionLedger.aggregate([
      {
        $match: {
          partnershipId: { $in: pIds },
          entryType: { $in: ['commission_credit', 'renewal_credit'] },
          status: { $ne: COMMISSION_STATUS.REVERSED }, }, },
      { $group: { _id: '$partnershipId', totalMinor: { $sum: '$amountMinor' } } },
    ]),
  ]);

  const codeMap = new Map();
  codes.forEach((c) => {
    const k = String(c.partnershipId);
    if (!codeMap.has(k)) codeMap.set(k, []);
    codeMap.get(k).push(c); });
  const custMap = Object.fromEntries(customerCounts.map((x) => [String(x._id), x.count]));
  const convMap = Object.fromEntries(conversionAgg.map((x) => [String(x._id), x.count]));
  const earnMap = Object.fromEntries(earningsAgg.map((x) => [String(x._id), x.totalMinor]));

  const items = partnerships.map((p) => {
    const pCodes = codeMap.get(String(p._id)) || [];
    const primaryCode = pCodes[0]?.code || null;
    const baseWebsite = p.companyId?.website ? p.companyId.website.replace(/\/$/, '') : '';
    const referralLink = primaryCode && baseWebsite ? `${baseWebsite}/?ref=${primaryCode}` : null;

    return {
      ...p,
      codes: pCodes,
      primaryCode,
      referralLink,
      totalReferrals: custMap[String(p._id)] || 0,
      totalConversions: convMap[String(p._id)] || 0,
      totalEarningsMinor: earnMap[String(p._id)] || 0, }; });

  return { items, pagination: buildPaginationMeta({ total, page, limit }) };
}

export async function acceptDirectPartnershipInvite(affiliateUserId, partnershipId) {
  await connectDB();
  const partnership = await Partnership.findOne({
    _id: partnershipId,
    affiliateUserId, });
  if (!partnership) throw new NotFoundError('Partnership invitation not found');
  if (partnership.status !== PARTNERSHIP_STATUS.PENDING_ACCEPTANCE) {
    throw new ValidationError('This partnership is not awaiting acceptance'); }
  partnership.status = PARTNERSHIP_STATUS.ACTIVE;
  partnership.acceptedAt = new Date();
  await partnership.save();
  return partnership;
}

export async function listAffiliateApplications(affiliateUserId, { page, limit, skip }) {
  await connectDB();
  const [items, total] = await Promise.all([
    AffiliateApplication.find({ affiliateUserId })
      .populate('companyId', 'name website category logoUrl status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    AffiliateApplication.countDocuments({ affiliateUserId }),
  ]);
  return { items, pagination: buildPaginationMeta({ total, page, limit }) };
}

export async function listAffiliateCustomers(affiliateUserId, { page, limit, skip }) {
  await connectDB();
  const convertedCustomerIds = await Conversion.distinct('customerId', { affiliateUserId });
  const filter = convertedCustomerIds.length
    ? { $or: [{ affiliateUserId }, { _id: { $in: convertedCustomerIds } }] }
    : { affiliateUserId };

  const [items, total] = await Promise.all([
    Customer.find(filter)
      .populate('companyId', 'name settings.defaultCurrency')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Customer.countDocuments(filter),
  ]);
  const customerIds = items.map((item) => item._id);
  const purchases = customerIds.length
    ? await Conversion.aggregate([
      { $match: {
        affiliateUserId,
        customerId: { $in: customerIds },
        eventType: { $in: ['purchase', 'renewal'] },
        paymentStatus: 'paid',
      } },
      { $sort: { occurredAt: -1 } },
      { $group: { _id: '$customerId', purchase: { $first: '$$ROOT' } } },
      { $replaceRoot: { newRoot: '$purchase' } },
      { $project: { customerId: 1, plan: 1, occurredAt: 1, amountMinor: 1, originalPriceMinor: 1, discountMinor: 1, currency: 1, referralCode: 1, couponCode: 1 } },
    ])
    : [];
  const latestPurchaseByCustomer = new Map();
  for (const purchase of purchases) {
    const id = String(purchase.customerId);
    if (!latestPurchaseByCustomer.has(id)) latestPurchaseByCustomer.set(id, purchase);
  }
  return {
    items: items.map((item) => {
      const latestPurchase = latestPurchaseByCustomer.get(String(item._id)) || null;
      return {
        ...item,
        referralCode: latestPurchase?.referralCode || latestPurchase?.couponCode || item.referralCode,
        latestPurchase,
      };
    }),
    pagination: buildPaginationMeta({ total, page, limit }),
  };
}

export async function listAffiliateConversions(affiliateUserId, { page, limit, skip }) {
  await connectDB();
  const [items, total] = await Promise.all([
    Conversion.find({ affiliateUserId })
      .populate('companyId', 'name')
      .populate('customerId', 'name email externalCustomerId')
      .sort({ occurredAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Conversion.countDocuments({ affiliateUserId }),
  ]);
  return { items, pagination: buildPaginationMeta({ total, page, limit }) };
}

export async function listAffiliateEarnings(affiliateUserId, { page, limit, skip, status }) {
  await connectDB();
  const filter = { affiliateUserId };
  if (status) filter.status = status;

  const [items, total, balanceByCompany] = await Promise.all([
    CommissionLedger.find(filter)
      .populate('companyId', 'name settings.defaultCurrency settings.minPayoutMinor')
      .populate('conversionId', 'eventId eventType amountMinor currency')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    CommissionLedger.countDocuments(filter),
    CommissionLedger.aggregate([
      {
        $match: {
          affiliateUserId,
          direction: 'credit',
          status: COMMISSION_STATUS.AVAILABLE,
          payoutRequestId: null, }, },
      {
        $group: {
          _id: '$companyId',
          availableMinor: { $sum: '$amountMinor' }, }, },
      {
        $lookup: {
          from: 'companies',
          localField: '_id',
          foreignField: '_id',
          as: 'company', }, },
      { $unwind: '$company' },
    ]),
  ]);

  return {
    items,
    availableByCompany: balanceByCompany.map((b) => ({
      companyId: String(b._id),
      companyName: b.company.name,
      currency: b.company.settings?.defaultCurrency || 'INR',
      minPayoutMinor: b.company.settings?.minPayoutMinor ?? 50000,
      availableMinor: b.availableMinor, })),
    pagination: buildPaginationMeta({ total, page, limit }), };
}

export async function listAffiliatePayouts(affiliateUserId, { page, limit, skip }) {
  await connectDB();
  const [items, total] = await Promise.all([
    PayoutRequest.find({ affiliateUserId })
      .populate('companyId', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    PayoutRequest.countDocuments({ affiliateUserId }),
  ]);
  return { items, pagination: buildPaginationMeta({ total, page, limit }) };
}

export async function getAffiliateProfileData(affiliateUserId) {
  await connectDB();
  const [user, profile] = await Promise.all([
    User.findById(affiliateUserId).select('name email mobile status avatarUrl').lean(),
    AffiliateProfile.findOne({ userId: affiliateUserId }).lean(),
  ]);
  if (!user) throw new NotFoundError('Affiliate not found');
  return { user, profile };
}

export async function updateAffiliateProfileData(affiliateUserId, input) {
  await connectDB();
  const user = await User.findById(affiliateUserId);
  if (!user) throw new NotFoundError('User not found');

  if (input.name) user.name = input.name;
  if (input.mobile !== undefined) user.mobile = input.mobile;
  if (input.profileImage !== undefined) user.avatarUrl = input.profileImage;
  await user.save();

  const profileUpdates = {};
  if (input.affiliateType) profileUpdates.affiliateType = input.affiliateType;
  if (input.category) profileUpdates.category = input.category;
  if (input.bio !== undefined) profileUpdates.bio = input.bio;
  if (input.website !== undefined) profileUpdates.website = input.website;
  if (input.profileImage !== undefined) profileUpdates.profileImage = input.profileImage;
  if (input.socialLinks) profileUpdates.socialLinks = input.socialLinks;

  const profile = await AffiliateProfile.findOneAndUpdate(
    { userId: affiliateUserId },
    { $set: profileUpdates },
    { new: true, upsert: true }
  ).lean();

  return { user, profile };
}
