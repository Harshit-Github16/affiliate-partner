import { handleApiError, successResponse } from '@/lib/api-response';
import { COMPANY_STATUS, ROLES, USER_STATUS } from '@/lib/constants';
import { connectDB } from '@/lib/mongodb';
import {
  AffiliateProfile,
  Company,
  CompanyProgram,
  Conversion,
  User,
} from '@/models';

export const runtime = 'nodejs';

export async function GET(req) {
  try {
    await connectDB();
    const pageValue = Number(new URL(req.url).searchParams.get('page') || '1');
    const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? Math.min(pageValue, 10000) : 1;
    const pageSize = 12;

    const [companies, totalCompanies, programs, topPartnersAgg, activeAffiliatesCount, totalConversionsCount] =
      await Promise.all([
        Company.find({ status: COMPANY_STATUS.ACTIVE, isPublic: true })
          .select('name slug website category description logoUrl settings.defaultCurrency')
          .sort({ createdAt: -1, _id: -1 })
          .skip((page - 1) * pageSize)
          .limit(pageSize)
          .lean(),
        Company.countDocuments({ status: COMPANY_STATUS.ACTIVE, isPublic: true }),
        CompanyProgram.find({ isActive: true, isDefault: true })
          .select('companyId commissionType commissionValue')
          .lean(),
        Conversion.aggregate([
          { $match: { paymentStatus: 'paid', eventType: { $in: ['purchase', 'renewal'] } } },
          {
            $group: {
              _id: '$affiliateUserId',
              conversions: { $sum: 1 },
              revenueMinor: { $sum: '$amountMinor' }, }, },
          { $sort: { conversions: -1, revenueMinor: -1 } },
          { $limit: 8 },
        ]),
        User.countDocuments({ role: ROLES.AFFILIATE, status: USER_STATUS.ACTIVE }),
        Conversion.countDocuments({ paymentStatus: 'paid' }),
      ]);

    const progMap = Object.fromEntries(programs.map((p) => [String(p.companyId), p]));
    const companyCards = companies.map((c) => ({
      id: String(c._id),
      name: c.name,
      slug: c.slug,
      website: c.website,
      category: c.category,
      description: c.description,
      logoUrl: c.logoUrl || '',
      currency: c.settings?.defaultCurrency || 'INR',
      commissionType: progMap[String(c._id)]?.commissionType ?? null,
      commissionValue: progMap[String(c._id)]?.commissionValue ?? null, }));

    // Enrich top partners, and also include active affiliates if fewer conversions exist
    const topIds = topPartnersAgg.map((t) => t._id);
    const activeUsers = await User.find({
      role: ROLES.AFFILIATE,
      status: USER_STATUS.ACTIVE, })
      .select('name avatarUrl')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean();

    const allCandidateIds = Array.from(
      new Set([...topIds.map(String), ...activeUsers.map((u) => String(u._id))])
    ).slice(0, 8);

    const [candidateUsers, candidateProfiles] = await Promise.all([
      User.find({ _id: { $in: allCandidateIds } }).select('name avatarUrl').lean(),
      AffiliateProfile.find({ userId: { $in: allCandidateIds } })
        .select('userId affiliateType category bio website')
        .lean(),
    ]);

    const userMap = Object.fromEntries(candidateUsers.map((u) => [String(u._id), u]));
    const profileMap = Object.fromEntries(candidateProfiles.map((p) => [String(p.userId), p]));
    const statsMap = Object.fromEntries(topPartnersAgg.map((t) => [String(t._id), t]));

    const topPartners = allCandidateIds.map((id) => ({
      id,
      name: userMap[id]?.name || 'Partner',
      avatarUrl: userMap[id]?.avatarUrl || '',
      affiliateType: profileMap[id]?.affiliateType || 'affiliate',
      category: profileMap[id]?.category || 'General',
      bio: profileMap[id]?.bio || '',
      conversions: statsMap[id]?.conversions || 0,
      revenueMinor: statsMap[id]?.revenueMinor || 0, }));

    return successResponse(
      {
        companies: companyCards,
        companyPagination: { page, totalPages: Math.ceil(totalCompanies / pageSize), total: totalCompanies },
        topPartners,
        metrics: {
          activeCompanies: totalCompanies,
          activeAffiliates: activeAffiliatesCount,
          totalConversions: totalConversionsCount, }, }, 'Showcase data loaded'
    ); } catch (error) {
    return handleApiError(error); }
}
