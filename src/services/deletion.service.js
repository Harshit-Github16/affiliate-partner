import { connectDB, supportsMongoTransactions, withTransaction } from '@/lib/mongodb';
import { ConflictError, NotFoundError } from '@/lib/errors';
import { AffiliateApplication, ApiKey, AuthToken, CommissionLedger, CommissionRule, Company, CompanyProgram, Conversion, Coupon, Customer, IntegrationLog, Notification, Partnership, PayoutRequest, PayoutTransaction, ReferralAttribution, ReferralCode, Session, User } from '@/models';

async function requireTransactions() {
  await connectDB();
  if (!(await supportsMongoTransactions())) throw new ConflictError('Deletion requires a database with transaction support.');
}

export async function deleteCompany(companyId) {
  await requireTransactions();
  await withTransaction(async (session) => {
    const company = await Company.findById(companyId).session(session);
    if (!company) throw new NotFoundError('Company not found');
    const filter = { companyId: company._id };
    const financial = await Promise.all([Conversion.exists(filter).session(session), CommissionLedger.exists(filter).session(session), PayoutRequest.exists(filter).session(session), PayoutTransaction.exists(filter).session(session)]);
    if (financial.some(Boolean)) throw new ConflictError('Company has financial records. Suspend it instead to preserve its history.');
    const admins = await User.find(filter).select('_id').session(session).lean();
    const adminIds = admins.map((user) => user._id);
    for (const Model of [AffiliateApplication, ApiKey, CommissionRule, CompanyProgram, Coupon, Customer, IntegrationLog, Notification, Partnership, ReferralAttribution, ReferralCode]) {
      await Model.deleteMany(filter, { session });
    }
    await Session.deleteMany({ userId: { $in: adminIds } }, { session });
    await AuthToken.deleteMany({ userId: { $in: adminIds } }, { session });
    await User.deleteMany(filter, { session });
    await Company.deleteOne({ _id: company._id }, { session });
  });
}

export async function deleteCompanyPartnership(companyId, partnershipId) {
  await requireTransactions();
  await withTransaction(async (session) => {
    const partnership = await Partnership.findOne({ _id: partnershipId, companyId }).session(session);
    if (!partnership) throw new NotFoundError('Partnership not found');
    const filter = { companyId: partnership.companyId, partnershipId: partnership._id };
    const financial = await Promise.all([Conversion.exists(filter).session(session), CommissionLedger.exists(filter).session(session)]);
    if (financial.some(Boolean)) throw new ConflictError('Partnership has financial records. Pause it instead to preserve its history.');
    await ReferralAttribution.deleteMany(filter, { session });
    await Customer.deleteMany(filter, { session });
    await ReferralCode.deleteMany(filter, { session });
    await AffiliateApplication.deleteMany({ companyId: partnership.companyId, affiliateUserId: partnership.affiliateUserId }, { session });
    await Partnership.deleteOne({ _id: partnership._id, companyId: partnership.companyId }, { session });
  });
}
