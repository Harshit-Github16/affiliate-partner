import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import mongoose from 'mongoose';
import { NextRequest } from 'next/server';
import { randomBytes } from 'node:crypto';

// Each run owns its database: the suite drops it during setup and teardown.
const testDatabaseName = `growpartner_test_${process.pid}_${randomBytes(6).toString('hex')}`;
const testMongoPort = process.env.GP_TEST_MONGO_PORT || '27017';
if (!/^\d{1,5}$/.test(testMongoPort)) throw new Error('Invalid local test MongoDB port');
process.env.MONGODB_URI = `mongodb://127.0.0.1:${testMongoPort}/${testDatabaseName}?directConnection=true`;
// Never write rate-limit keys into a developer's running Redis instance.
process.env.REDIS_URL = 'redis://127.0.0.1:1';
process.env.ENCRYPTION_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
process.env.AUTH_SECRET = 'test-auth-secret-key';
process.env.NODE_ENV = 'test';

import { connectDB } from '@/lib/mongodb';
import { getPublicAppUrl } from '@/lib/app-url';
import { hashPassword } from '@/lib/auth';
import { generateTotpSecret, getCurrentTotpCode, signHmacSha256, sha256 } from '@/lib/crypto';
import { ROLES, SESSION_COOKIE_NAME, USER_STATUS } from '@/lib/constants';
import { maturePendingCommissions } from '@/services/commission.service';
import {
  CommissionLedger,
  AuthToken,
  Company,
  Conversion,
  Customer,
  Partnership,
  PayoutRequest,
  ReferralCode,
  User,
} from '@/models';

import { GET as publicShowcaseRoute } from '@/app/api/public/showcase/route';
import { PATCH as updateCompanySettingsRoute } from '@/app/api/companies/settings/route';
import { GET as publicCompanyRoute } from '@/app/api/public/companies/[slug]/route';
import { GET as supportVisitorGet, POST as supportVisitorPost } from '@/app/api/public/support-chat/route';
import { POST as supportEmailRoute } from '@/app/api/public/support-chat/email/route';
import Notification from '@/models/Notification';
import * as mailJobs from '@/jobs/queues';
import { GET as supportAdminList } from '@/app/api/admin/support-chat/route';
import { POST as supportAdminReply } from '@/app/api/admin/support-chat/[id]/route';
import { POST as registerRoute } from '@/app/api/auth/register/route';
import { POST as verifyEmailRoute } from '@/app/api/auth/verify-email/route';
import { POST as loginRoute } from '@/app/api/auth/login/route';
import { GET as meRoute } from '@/app/api/auth/me/route';
import { POST as forgotPasswordRoute } from '@/app/api/auth/forgot-password/route';
import { POST as resetPasswordRoute } from '@/app/api/auth/reset-password/route';
import { POST as acceptInviteRoute } from '@/app/api/auth/accept-invite/route';
import { POST as mfaSetupRoute } from '@/app/api/auth/mfa/setup/route';
import { POST as mfaEnableRoute } from '@/app/api/auth/mfa/enable/route';

import { POST as createCompanyRoute, GET as listCompaniesRoute } from '@/app/api/admin/companies/route';
import { PATCH as updateCompanyRoute } from '@/app/api/admin/companies/[id]/route';
import { POST as companyRequestRoute } from '@/app/api/public/company-registration/route';
import { POST as verifyCompanyRequestRoute } from '@/app/api/public/company-registration/verify/route';
import { GET as listCompanyRequestsRoute } from '@/app/api/admin/company-registration-requests/route';
import { PATCH as reviewCompanyRequestRoute } from '@/app/api/admin/company-registration-requests/[id]/route';

import { POST as directAddAffiliateRoute, GET as companyAffiliatesRoute } from '@/app/api/companies/affiliates/route';
import { POST as reviewApplicationRoute } from '@/app/api/companies/applications/[id]/review/route';
import { GET as companyDashboardRoute } from '@/app/api/companies/dashboard/route';
import { GET as companyConversionsRoute } from '@/app/api/companies/conversions/route';
import { POST as approveCommissionRoute } from '@/app/api/companies/commissions/[id]/approve/route';
import AuditLog from '@/models/AuditLog';
import { POST as createCommissionRuleRoute } from '@/app/api/companies/commissions/rules/route';
import { PATCH as companyPayoutActionRoute } from '@/app/api/companies/payouts/[id]/route';

import { POST as affiliateApplyRoute } from '@/app/api/affiliates/applications/route';
import { GET as affiliateExploreRoute } from '@/app/api/affiliates/explore/route';
import { GET as affiliatePartnershipsRoute } from '@/app/api/affiliates/partnerships/route';
import { GET as affiliateConversionsRoute } from '@/app/api/affiliates/conversions/route';
import { PUT as updatePayoutDetailsRoute } from '@/app/api/affiliates/payout-details/route';
import { POST as requestPayoutRoute } from '@/app/api/affiliates/payouts/route';

import { POST as sdkValidateRoute } from '@/app/api/tracking/validate/route';
import { POST as sdkAttributionRoute } from '@/app/api/tracking/attribution/route';
import { POST as signupTrackingRoute } from '@/app/api/v1/tracking/signup/route';
import { POST as s2sConversionRoute } from '@/app/api/v1/s2s/conversions/route';
import { POST as s2sSignupRoute } from '@/app/api/v1/s2s/signup/route';

function makeJsonReq(url, method, body = null, { cookie = null, headers = {} } = {}) {
  const init = {
    method,
    headers: {
      'content-type': 'application/json',
      host: 'localhost:3000',
      'x-real-ip': testDatabaseName,
      ...(cookie ? { cookie: `${SESSION_COOKIE_NAME}=${cookie}` } : {}),
      ...headers,
    },
  };
  if (body !== null) {
    init.body = typeof body === 'string' ? body : JSON.stringify(body);
  }
  return new NextRequest(`http://localhost:3000${url}`, init);
}

function extractSessionCookie(res) {
  const cookie = res.cookies.get(SESSION_COOKIE_NAME);
  return cookie?.value || null;
}

describe('GrowPartner End-to-End Business & Security Workflows', () => {
  let superCookie;
  let companyACookie;
  let companyBCookie;
  let affiliateCookie;

  let companyAId;
  let companyBId;
  let companyAProjectKey;
  let companyASecretKey;
  let companyBProjectKey;
  let companyBSecretKey;
  let affiliateUserId;

  beforeAll(async () => {
    await connectDB();
    await mongoose.connection.db.dropDatabase();

    // Provision initial Super Admin directly in test DB
    await User.create({
      name: 'Test Super Admin',
      email: 'super@test.com',
      passwordHash: await hashPassword('Super@12345'),
      role: ROLES.SUPER_ADMIN,
      status: USER_STATUS.ACTIVE,
      emailVerifiedAt: new Date(),
    });
  });

  afterAll(async () => {
    await mongoose.connection.db.dropDatabase();
    await mongoose.disconnect();
  });

  it('authenticates Super Admin, validates session, and enforces RBAC', async () => {
    // Unauthenticated check
    const unauthRes = await listCompaniesRoute(makeJsonReq('/api/admin/companies', 'GET'));
    expect(unauthRes.status).toBe(401);

    // Super Admin login
    const loginRes = await loginRoute(
      makeJsonReq('/api/auth/login', 'POST', {
        email: 'super@test.com',
        password: 'Super@12345',
      })
    );
    expect(loginRes.status).toBe(200);
    superCookie = extractSessionCookie(loginRes);
    expect(superCookie).toBeTruthy();

    const meRes = await meRoute(makeJsonReq('/api/auth/me', 'GET', null, { cookie: superCookie }));
    const meJson = await meRes.json();
    expect(meRes.status).toBe(200);
    expect(meJson.data.user.role).toBe(ROLES.SUPER_ADMIN);
  });

  it('supports TOTP MFA setup, enablement, and enforcement on login', async () => {
    const setupRes = await mfaSetupRoute(
      makeJsonReq('/api/auth/mfa/setup', 'POST', {}, { cookie: superCookie })
    );
    const setupJson = await setupRes.json();
    expect(setupRes.status).toBe(200);
    const secret = setupJson.data.secret;
    expect(secret).toBeTruthy();

    const code = getCurrentTotpCode(secret);
    const enableRes = await mfaEnableRoute(
      makeJsonReq('/api/auth/mfa/enable', 'POST', { code }, { cookie: superCookie })
    );
    expect(enableRes.status).toBe(200);

    // Login without TOTP asks for MFA
    const mfaChallenge = await loginRoute(
      makeJsonReq('/api/auth/login', 'POST', {
        email: 'super@test.com',
        password: 'Super@12345',
      })
    );
    const mfaJson = await mfaChallenge.json();
    expect(mfaJson.data.mfaRequired).toBe(true);

    // Login with valid TOTP succeeds
    const okLogin = await loginRoute(
      makeJsonReq('/api/auth/login', 'POST', {
        email: 'super@test.com',
        password: 'Super@12345',
        totpCode: getCurrentTotpCode(secret),
      })
    );
    expect(okLogin.status).toBe(200);
    superCookie = extractSessionCookie(okLogin);
  });

  it('keeps company requests out of review until email OTP succeeds', async () => {
    const created = await companyRequestRoute(makeJsonReq('/api/public/company-registration', 'POST', { companyName: 'OTP Business', website: 'https://example.test', businessEmail: 'company@example.test', contactPerson: 'Test Person', mobile: '1234567890', category: 'SaaS' }));
    expect(created.status).toBe(201);
    const data = (await created.json()).data;
    const before = await listCompanyRequestsRoute(makeJsonReq('/api/admin/company-registration-requests', 'GET', null, { cookie: superCookie }));
    expect((await before.json()).data.items.some((item) => item._id === data.requestId)).toBe(false);
    const premature = await reviewCompanyRequestRoute(makeJsonReq('/api/admin/company-registration-requests/' + data.requestId, 'PATCH', { status: 'approved' }, { cookie: superCookie }), { params: Promise.resolve({ id: data.requestId }) });
    expect(premature.status).toBe(404);
    const bad = data.testOtp === '000000' ? '999999' : '000000';
    expect((await verifyCompanyRequestRoute(makeJsonReq('/api/public/company-registration/verify', 'POST', { requestId: data.requestId, otp: bad }))).status).toBe(422);
    const attempts = await Promise.all([1, 2].map(() => verifyCompanyRequestRoute(makeJsonReq('/api/public/company-registration/verify', 'POST', { requestId: data.requestId, otp: data.testOtp }))));
    expect(attempts.map((response) => response.status).sort()).toEqual([200, 422]);
    const after = await listCompanyRequestsRoute(makeJsonReq('/api/admin/company-registration-requests', 'GET', null, { cookie: superCookie }));
    expect((await after.json()).data.items.some((item) => item._id === data.requestId)).toBe(true);
  });

  it('ignores a stale password in invite-only company setup and requires OTP', async () => {
    const response = await createCompanyRoute(makeJsonReq('/api/admin/companies', 'POST', {
      name: 'Invite Only Corp', website: 'https://invite.example.test', businessEmail: 'business@invite.example.test',
      contactPerson: 'Invite Admin', mobile: '1234567890', category: 'SaaS', adminName: 'Invite Admin',
      adminEmail: 'admin@invite.example.test', adminPassword: '123456789', sendInviteOnly: true,
    }, { cookie: superCookie }));
    expect(response.status).toBe(201);
    const data = (await response.json()).data;
    const user = await User.findOne({ email: 'admin@invite.example.test' }).select('+passwordHash').lean();
    expect(user.passwordHash).toBeNull();
    expect((await Company.findById(data.company._id).lean()).status).toBe('inactive');
    const wrong = data.testInviteOtp === '000000' ? '999999' : '000000';
    expect((await acceptInviteRoute(makeJsonReq('/api/auth/accept-invite', 'POST', { token: data.devInviteToken, password: 'ValidPass1', otp: wrong }))).status).toBe(422);
    expect((await Company.findById(data.company._id).lean()).status).toBe('inactive');
    const claimed = await acceptInviteRoute(makeJsonReq('/api/auth/accept-invite', 'POST', { token: data.devInviteToken, password: 'ValidPass1', otp: data.testInviteOtp }));
    expect(claimed.status).toBe(200);
    expect((await loginRoute(makeJsonReq('/api/auth/login', 'POST', { email: user.email, password: 'ValidPass1' }))).status).toBe(200);
    expect((await Company.findById(data.company._id).lean()).status).toBe('active');
  });

  it('allows Super Admin to create two isolated companies and handles suspension', async () => {
    const resA = await createCompanyRoute(
      makeJsonReq(
        '/api/admin/companies',
        'POST',
        {
          name: 'NiftyTrader',
          website: 'https://niftytrader.in',
          businessEmail: 'biz@niftytrader.in',
          contactPerson: 'Vikram',
          mobile: '+919800000010',
          category: 'FinTech',
          isPublic: true,
          adminName: 'Vikram Admin',
          adminEmail: 'vikram@niftytrader.in',
          adminPassword: 'Company@12345',
        },
        { cookie: superCookie }
      )
    );
    const jsonA = await resA.json();
    expect(resA.status).toBe(201);
    expect(jsonA.data.devInviteUrl).toBe(`${getPublicAppUrl()}/accept-invite?token=${jsonA.data.devInviteToken}`);
    companyAId = jsonA.data.company._id;
    companyAProjectKey = jsonA.data.apiKey.publishableKey;
    companyASecretKey = jsonA.data.rawSecretKey;

    const resB = await createCompanyRoute(
      makeJsonReq(
        '/api/admin/companies',
        'POST',
        {
          name: 'StockeZee',
          website: 'https://stockezee.com',
          businessEmail: 'biz@stockezee.com',
          contactPerson: 'Ananya',
          mobile: '+919800000020',
          category: 'Wealth',
          adminName: 'Ananya Admin',
          adminEmail: 'ananya@stockezee.com',
          adminPassword: 'Company@12345',
        },
        { cookie: superCookie }
      )
    );
    const jsonB = await resB.json();
    expect(resB.status).toBe(201);
    companyBId = jsonB.data.company._id;
    companyBProjectKey = jsonB.data.apiKey.publishableKey;
    companyBSecretKey = jsonB.data.rawSecretKey;

    const unverifiedCompanyLogin = await loginRoute(makeJsonReq('/api/auth/login', 'POST', { email: 'vikram@niftytrader.in', password: 'Company@12345' }));
    expect(unverifiedCompanyLogin.status).toBe(403);
    expect((await Company.findById(companyAId).lean()).status).toBe('inactive');
    expect((await acceptInviteRoute(makeJsonReq('/api/auth/accept-invite', 'POST', { token: jsonA.data.devInviteToken, password: 'Company@12345', otp: jsonA.data.testInviteOtp }))).status).toBe(200);
    expect((await acceptInviteRoute(makeJsonReq('/api/auth/accept-invite', 'POST', { token: jsonB.data.devInviteToken, password: 'Company@12345', otp: jsonB.data.testInviteOtp }))).status).toBe(200);
    expect((await Company.findById(companyAId).lean()).status).toBe('active');

    // Login Company A and Company B admins
    const loginA = await loginRoute(
      makeJsonReq('/api/auth/login', 'POST', {
        email: 'vikram@niftytrader.in',
        password: 'Company@12345',
      })
    );
    companyACookie = extractSessionCookie(loginA);

    const loginB = await loginRoute(
      makeJsonReq('/api/auth/login', 'POST', {
        email: 'ananya@stockezee.com',
        password: 'Company@12345',
      })
    );
    companyBCookie = extractSessionCookie(loginB);

    // Company Admin cannot access Super Admin route
    const forbiddenAdmin = await listCompaniesRoute(
      makeJsonReq('/api/admin/companies', 'GET', null, { cookie: companyACookie })
    );
    expect(forbiddenAdmin.status).toBe(403);

    // Suspend Company B -> existing session is revoked (401) and new login is blocked (403), then reactivate
    const suspRes = await updateCompanyRoute(
      makeJsonReq(`/api/admin/companies/${companyBId}`, 'PATCH', { status: 'suspended' }, { cookie: superCookie }),
      { params: Promise.resolve({ id: companyBId }) }
    );
    expect(suspRes.status).toBe(200);

    const blockedB = await companyDashboardRoute(
      makeJsonReq('/api/companies/dashboard', 'GET', null, { cookie: companyBCookie })
    );
    expect(blockedB.status).toBe(401);

    const blockedLoginB = await loginRoute(
      makeJsonReq('/api/auth/login', 'POST', {
        email: 'ananya@stockezee.com',
        password: 'Company@12345',
      })
    );
    expect(blockedLoginB.status).toBe(403);

    await updateCompanyRoute(
      makeJsonReq(`/api/admin/companies/${companyBId}`, 'PATCH', { status: 'active' }, { cookie: superCookie }),
      { params: Promise.resolve({ id: companyBId }) }
    );

    const reLoginB = await loginRoute(
      makeJsonReq('/api/auth/login', 'POST', {
        email: 'ananya@stockezee.com',
        password: 'Company@12345',
      })
    );
    expect(reLoginB.status).toBe(200);
    companyBCookie = extractSessionCookie(reLoginB);
  });

  it('locks an email code after five incorrect attempts', async () => {
    const res = await registerRoute(makeJsonReq('/api/auth/register', 'POST', {
      name: 'OTP Test', email: 'otp-limit@example.test', password: 'Partner@12345',
      affiliateType: 'affiliate', category: 'General',
    }));
    expect(res.status).toBe(201);
    const data = (await res.json()).data;
    const incorrect = data.testInviteOtp === '000000' ? '999999' : '000000';
    for (let attempt = 0; attempt < 5; attempt++) {
      expect((await acceptInviteRoute(makeJsonReq('/api/auth/accept-invite', 'POST', { token: data.testInviteToken, password: 'Partner@12345', otp: incorrect }))).status).toBe(422);
    }
    expect((await acceptInviteRoute(makeJsonReq('/api/auth/accept-invite', 'POST', { token: data.testInviteToken, password: 'Partner@12345', otp: data.testInviteOtp }))).status).toBe(422);
    expect((await User.findOne({ email: 'otp-limit@example.test' }).lean()).status).toBe(USER_STATUS.PENDING_INVITE);
  });

  it('requires affiliate email verification before login and supports reset and partnerships', async () => {
    const regRes = await registerRoute(
      makeJsonReq('/api/auth/register', 'POST', {
        name: 'Rahul Creator',
        email: 'rahul@creator.in',
        mobile: '+919876543210',
        password: 'Partner@12345',
        affiliateType: 'influencer',
        category: 'Finance',
      })
    );
    const regJson = await regRes.json();
    expect(regRes.status).toBe(201);
    expect(regJson.data.user.status).toBe(USER_STATUS.PENDING_INVITE);
    expect(extractSessionCookie(regRes)).toBeFalsy();
    affiliateUserId = regJson.data.user.id;

    // Password alone must not activate an unverified account.
    const immediateLogin = await loginRoute(
      makeJsonReq('/api/auth/login', 'POST', {
        email: 'rahul@creator.in',
        password: 'Partner@12345',
      })
    );
    expect(immediateLogin.status).toBe(403);
    const wrongOtp = regJson.data.testInviteOtp === '000000' ? '999999' : '000000';
    expect((await acceptInviteRoute(makeJsonReq('/api/auth/accept-invite', 'POST', { token: regJson.data.testInviteToken, password: 'Partner@12345', otp: wrongOtp }))).status).toBe(422);
    expect((await User.findById(affiliateUserId).lean()).status).toBe(USER_STATUS.PENDING_INVITE);
    expect((await verifyEmailRoute(makeJsonReq('/api/auth/verify-email', 'POST', { token: 'invalid-token-1234567890' }))).status).toBe(422);
    await AuthToken.updateOne({ tokenHash: sha256(regJson.data.testInviteToken) }, { $set: { expiresAt: new Date(Date.now() - 1000) } });
    expect((await acceptInviteRoute(makeJsonReq('/api/auth/accept-invite', 'POST', { token: regJson.data.testInviteToken, password: 'Partner@12345', otp: regJson.data.testInviteOtp }))).status).toBe(422);
    await AuthToken.updateOne({ tokenHash: sha256(regJson.data.testInviteToken) }, { $set: { expiresAt: new Date(Date.now() + 60000) } });
    const verified = await acceptInviteRoute(makeJsonReq('/api/auth/accept-invite', 'POST', { token: regJson.data.testInviteToken, password: 'Partner@12345', otp: regJson.data.testInviteOtp }));
    expect(verified.status).toBe(200);
    const reused = await acceptInviteRoute(makeJsonReq('/api/auth/accept-invite', 'POST', { token: regJson.data.testInviteToken, password: 'Partner@12345', otp: regJson.data.testInviteOtp }));
    expect(reused.status).toBe(422);

    // Forgot & reset password flow
    const forgotRes = await forgotPasswordRoute(
      makeJsonReq('/api/auth/forgot-password', 'POST', { email: 'rahul@creator.in' })
    );
    const forgotJson = await forgotRes.json();
    const resetRes = await resetPasswordRoute(
      makeJsonReq('/api/auth/reset-password', 'POST', {
        token: forgotJson.data.devResetToken,
        password: 'PartnerNew@12345',
      })
    );
    expect(resetRes.status).toBe(200);

    // Login affiliate
    const affLogin = await loginRoute(
      makeJsonReq('/api/auth/login', 'POST', {
        email: 'rahul@creator.in',
        password: 'PartnerNew@12345',
      })
    );
    expect(affLogin.status).toBe(200);
    affiliateCookie = extractSessionCookie(affLogin);

    // Only explicitly public companies are discoverable by affiliates.
    const exploreRes = await affiliateExploreRoute(
      makeJsonReq('/api/affiliates/explore', 'GET', null, { cookie: affiliateCookie })
    );
    const exploreJson = await exploreRes.json();
    expect(exploreRes.status).toBe(200);
    expect(exploreJson.data.items.map((company) => String(company._id))).toContain(companyAId);
    expect(exploreJson.data.items.map((company) => String(company._id))).not.toContain(companyBId);

    // A private company also rejects direct application attempts when its ID is known.
    const privateApplyRes = await affiliateApplyRoute(
      makeJsonReq(
        '/api/affiliates/applications',
        'POST',
        { companyId: companyBId, pitch: 'Finance content', promotionalChannels: 'YouTube' },
        { cookie: affiliateCookie }
      )
    );
    expect(privateApplyRes.status).toBe(404);

    // Apply to Company A
    const applyRes = await affiliateApplyRoute(
      makeJsonReq(
        '/api/affiliates/applications',
        'POST',
        { companyId: companyAId, pitch: 'YouTube finance reviews', promotionalChannels: 'YouTube' },
        { cookie: affiliateCookie }
      )
    );
    const applyJson = await applyRes.json();
    expect(applyRes.status).toBe(201);

    // Company A approves application with 20% commission and RAHUL20 code
    const revRes = await reviewApplicationRoute(
      makeJsonReq(
        `/api/companies/applications/${applyJson.data.application._id}/review`,
        'POST',
        {
          action: 'approve',
          commissionType: 'percentage',
          commissionValue: 2000,
          promoCode: 'RAHUL20',
        },
        { cookie: companyACookie }
      ),
      { params: Promise.resolve({ id: applyJson.data.application._id }) }
    );
    expect(revRes.status).toBe(200);

    // Company B directly adds the existing affiliate with code RAHULSTOCK and 25% commission
    const directRes = await directAddAffiliateRoute(
      makeJsonReq(
        '/api/companies/affiliates',
        'POST',
        {
          fullName: 'Rahul Creator',
          email: 'rahul@creator.in',
          affiliateType: 'influencer',
          commissionType: 'percentage',
          commissionValue: 2500,
          promoCode: 'RAHULSTOCK',
        },
        { cookie: companyBCookie }
      )
    );
    const directJson = await directRes.json();
    expect(directRes.status).toBe(201);
    expect(directJson.data.caseType).toBe('linked_existing_affiliate');

    // Company B direct-invites a brand new affiliate (must require invite claim, no default password)
    const inviteRes = await directAddAffiliateRoute(
      makeJsonReq(
        '/api/companies/affiliates',
        'POST',
        {
          fullName: 'New Creator',
          email: 'newcreator@example.com',
          affiliateType: 'creator',
          commissionType: 'fixed',
          commissionValue: 50000,
          promoCode: 'NEW500',
        },
        { cookie: companyBCookie }
      )
    );
    const inviteJson = await inviteRes.json();
    expect(inviteRes.status).toBe(201);
    expect(inviteJson.data.caseType).toBe('invited_new_affiliate');

    const claimRes = await acceptInviteRoute(
      makeJsonReq('/api/auth/accept-invite', 'POST', {
        token: inviteJson.data.devInviteToken,
        password: 'Claimed@12345',
        otp: inviteJson.data.testInviteOtp,
      })
    );
    expect(claimRes.status).toBe(200);
    expect((await User.findOne({ email: 'newcreator@example.com' }).lean()).status).toBe(USER_STATUS.ACTIVE);
    expect((await Partnership.findById(inviteJson.data.partnership._id).lean()).status).toBe('active');

    // Verify Company Isolation: Company A only sees RAHUL20, not Company B's NEW500
    const compAAffRes = await companyAffiliatesRoute(
      makeJsonReq('/api/companies/affiliates', 'GET', null, { cookie: companyACookie })
    );
    const compAAffJson = await compAAffRes.json();
    expect(compAAffJson.data.items.length).toBe(1);
    expect(compAAffJson.data.items[0].codes[0].code).toBe('RAHUL20');

    // Affiliate sees both partnerships with distinct codes
    const affPartRes = await affiliatePartnershipsRoute(
      makeJsonReq('/api/affiliates/partnerships', 'GET', null, { cookie: affiliateCookie })
    );
    const affPartJson = await affPartRes.json();
    expect(affPartJson.data.items.length).toBe(2);
  });

  it('enforces tracking validations, attribution, self-referral prevention, duplicate prevention, and HMAC verification', async () => {
    // Valid code check
    const validRes = await sdkValidateRoute(
      makeJsonReq('/api/tracking/validate', 'POST', {
        projectKey: companyAProjectKey,
        code: 'RAHUL20',
      })
    );
    expect(validRes.status).toBe(200);

    // Invalid code rejected
    const invalidRes = await sdkValidateRoute(
      makeJsonReq('/api/tracking/validate', 'POST', {
        projectKey: companyAProjectKey,
        code: 'NONEXISTENT',
      })
    );
    expect(invalidRes.status).toBe(404);

    // Expired code rejected
    await ReferralCode.create({
      companyId: companyAId,
      partnershipId: (await ReferralCode.findOne({ companyId: companyAId, code: 'RAHUL20' })).partnershipId,
      affiliateUserId,
      code: 'EXPIRED20',
      isActive: true,
      expiresAt: new Date(Date.now() - 10000),
      createdBy: affiliateUserId,
    });
    const expRes = await sdkValidateRoute(
      makeJsonReq('/api/tracking/validate', 'POST', {
        projectKey: companyAProjectKey,
        code: 'EXPIRED20',
      })
    );
    expect(expRes.status).toBe(422);

    // Record link attribution then manual promo attribution (manual wins under default policy)
    const attr1 = await sdkAttributionRoute(
      makeJsonReq('/api/tracking/attribution', 'POST', {
        projectKey: companyAProjectKey,
        visitorId: 'vis_001',
        code: 'RAHUL20',
        source: 'link',
        plan: { id: 'YEARLY', name: 'Yearly Plan', billingCycle: 'yearly' },
      })
    );
    expect(attr1.status).toBe(200);
    const attr1Json = await attr1.json();
    expect(attr1Json.data.plan).toEqual({
      id: 'YEARLY',
      name: 'Yearly Plan',
      billingCycle: 'yearly',
    });
    expect(attr1Json.data.program).toBeTruthy();
    expect(Array.isArray(attr1Json.data.plans)).toBe(true);

    // Self-referral blocked
    const selfRes = await signupTrackingRoute(
      makeJsonReq(
        '/api/v1/tracking/signup',
        'POST',
        { customerId: 'CUST_SELF', referralCode: 'RAHUL20', email: 'rahul@creator.in' },
        { headers: { 'x-project-key': companyAProjectKey } }
      )
    );
    expect(selfRes.status).toBe(403);

    // Valid signup attribution
    const signup1 = await signupTrackingRoute(
      makeJsonReq(
        '/api/v1/tracking/signup',
        'POST',
        { customerId: 'CUSTOMER_123', visitorId: 'vis_001', email: 'buyer@example.com' },
        { headers: { 'x-project-key': companyAProjectKey } }
      )
    );
    const signup1Json = await signup1.json();
    expect(signup1.status).toBe(200);
    expect(signup1Json.data.duplicatePrevented).toBe(false);
    expect(signup1Json.data.customer.identitySource).toBe('browser_unverified');

    // Duplicate signup prevented idempotently
    const signupDup = await signupTrackingRoute(
      makeJsonReq(
        '/api/v1/tracking/signup',
        'POST',
        { customerId: 'CUSTOMER_123', referralCode: 'RAHUL20' },
        { headers: { 'x-project-key': companyAProjectKey } }
      )
    );
    const signupDupJson = await signupDup.json();
    expect(signupDup.status).toBe(200);
    expect(signupDupJson.data.duplicatePrevented).toBe(true);

    const unverifiedPayload = JSON.stringify({ eventId: 'PAY_UNVERIFIED', customerId: 'CUSTOMER_123', eventType: 'purchase', paymentStatus: 'paid', amountPaid: 1000, currency: 'INR' });
    const unverifiedTs = Math.floor(Date.now() / 1000);
    const unverifiedSig = signHmacSha256(companyASecretKey, `${unverifiedTs}.${unverifiedPayload}`);
    const unverifiedRes = await s2sConversionRoute(makeJsonReq('/api/v1/s2s/conversions', 'POST', unverifiedPayload, { headers: { 'x-api-key': companyASecretKey, 'x-growpartner-signature': `t=${unverifiedTs},v1=${unverifiedSig}` } }));
    expect(unverifiedRes.status).toBe(422);

    const serverSignupBody = JSON.stringify({ customerId: 'CUSTOMER_123', referralCode: 'RAHUL20', email: 'buyer@example.com' });
    const serverSignupTs = Math.floor(Date.now() / 1000);
    const serverSignupSig = signHmacSha256(companyASecretKey, `${serverSignupTs}.${serverSignupBody}`);
    const serverSignup = await s2sSignupRoute(makeJsonReq('/api/v1/s2s/signup', 'POST', serverSignupBody, { headers: { 'x-api-key': companyASecretKey, 'x-growpartner-signature': `t=${serverSignupTs},v1=${serverSignupSig}` } }));
    expect(serverSignup.status).toBe(200);
    expect((await Customer.findOne({ companyId: companyAId, externalCustomerId: 'CUSTOMER_123' }).lean()).identitySource).toBe('server_asserted');
    const poisoned = await signupTrackingRoute(makeJsonReq('/api/v1/tracking/signup', 'POST', { customerId: 'CUSTOMER_123', referralCode: 'RAHUL20', currentPlan: { name: 'Untrusted fake plan', originalPriceMinor: 999999 } }, { headers: { 'x-project-key': companyAProjectKey } }));
    expect(poisoned.status).toBe(200);
    expect((await Customer.findOne({ companyId: companyAId, externalCustomerId: 'CUSTOMER_123' }).lean()).currentPlan?.name || '').not.toBe('Untrusted fake plan');

    // S2S Conversion: reject invalid HMAC
    const payloadStr = JSON.stringify({
      eventId: 'PAY_100',
      customerId: 'CUSTOMER_123',
      eventType: 'purchase',
      paymentStatus: 'paid',
      amountPaid: 1000,
      currency: 'INR',
      plan: { id: 'YEARLY', name: 'Yearly', billingCycle: 'yearly' },
    });
    const ts = Math.floor(Date.now() / 1000);

    const badSigRes = await s2sConversionRoute(
      makeJsonReq('/api/v1/s2s/conversions', 'POST', payloadStr, {
        headers: {
          'x-api-key': companyASecretKey,
          'x-growpartner-signature': `t=${ts},v1=000000deadbeef`,
        },
      })
    );
    expect(badSigRes.status).toBe(401);

    // S2S Conversion: reject stale timestamp replay
    const staleTs = ts - 600;
    const staleSig = signHmacSha256(companyASecretKey, `${staleTs}.${payloadStr}`);
    const staleRes = await s2sConversionRoute(
      makeJsonReq('/api/v1/s2s/conversions', 'POST', payloadStr, {
        headers: {
          'x-api-key': companyASecretKey,
          'x-growpartner-signature': `t=${staleTs},v1=${staleSig}`,
        },
      })
    );
    expect(staleRes.status).toBe(401);
  });

  it('calculates percentage/fixed/renewal commissions, handles partial & full refunds, and enforces concurrency-safe payouts', async () => {
    const sendS2S = async (secretKey, bodyObj, { includeTax = true } = {}) => {
      const event = includeTax && ['purchase', 'renewal'].includes(bodyObj.eventType) && bodyObj.paymentStatus === 'paid' && bodyObj.taxAmountMinor == null ? { ...bodyObj, taxAmountMinor: 0 } : bodyObj;
      const raw = JSON.stringify(event);
      const ts = Math.floor(Date.now() / 1000);
      const sig = signHmacSha256(secretKey, `${ts}.${raw}`);
      return s2sConversionRoute(
        makeJsonReq('/api/v1/s2s/conversions', 'POST', raw, {
          headers: {
            'x-api-key': secretKey,
            'x-growpartner-signature': `t=${ts},v1=${sig}`,
          },
        })
      );
    };

    // Missing GST must be rejected without consuming the event ID.
    const missingTax = await sendS2S(companyASecretKey, { eventId: 'PAY_100', customerId: 'CUSTOMER_123', eventType: 'purchase', paymentStatus: 'paid', amountMinor: 118000, currency: 'INR' }, { includeTax: false });
    expect(missingTax.status).toBe(422);
    expect(await Conversion.findOne({ companyId: companyAId, eventId: 'PAY_100' })).toBeNull();

    const invalidTax = await sendS2S(companyASecretKey, { eventId: 'PAY_INVALID_TAX', customerId: 'CUSTOMER_123', eventType: 'purchase', paymentStatus: 'paid', amountMinor: 10000, taxAmountMinor: 10001, currency: 'INR' });
    expect(invalidTax.status).toBe(422);
    expect(await Conversion.findOne({ companyId: companyAId, eventId: 'PAY_INVALID_TAX' })).toBeNull();

    // 1. ₹1,180 payable includes ₹180 GST: 20% of ₹1,000 = ₹200.
    const convRes = await sendS2S(companyASecretKey, {
      eventId: 'PAY_100',
      customerId: 'CUSTOMER_123',
      eventType: 'purchase',
      paymentStatus: 'paid',
      amountMinor: 118000,
      taxAmountMinor: 18000,
      currency: 'INR',
      plan: { id: 'YEARLY', name: 'Yearly', billingCycle: 'yearly' },
    });
    const convJson = await convRes.json();
    expect(convRes.status).toBe(200);
    expect(convJson.data.commissionLedger.amountMinor).toBe(20000);
    expect(convJson.data.commissionLedger.commissionBaseMinor).toBe(100000);

    // Idempotent duplicate eventId does not double-credit
    const dupConvRes = await sendS2S(companyASecretKey, {
      eventId: 'PAY_100',
      customerId: 'CUSTOMER_123',
      eventType: 'purchase',
      paymentStatus: 'paid',
      amountMinor: 118000,
      taxAmountMinor: 18000,
      currency: 'INR',
      plan: { id: 'YEARLY', name: 'Yearly', billingCycle: 'yearly' },
    });
    const dupConvJson = await dupConvRes.json();
    expect(dupConvJson.data.idempotent).toBe(true);

    // 2. Renewal with plan-specific fixed rule on Company A: ₹300 fixed (30000 minor)
    const ruleRes = await createCommissionRuleRoute(
      makeJsonReq(
        '/api/companies/commissions/rules',
        'POST',
        {
          name: 'Yearly Renewal Fixed',
          planId: 'YEARLY',
          eventType: 'renewal',
          commissionType: 'fixed',
          commissionValue: 30000,
          priority: 50,
        },
        { cookie: companyACookie }
      )
    );
    expect(ruleRes.status).toBe(201);

    const renewalRes = await sendS2S(companyASecretKey, {
      eventId: 'REN_101',
      customerId: 'CUSTOMER_123',
      eventType: 'renewal',
      paymentStatus: 'paid',
      amountPaid: 1000,
      currency: 'INR',
      plan: { id: 'YEARLY', name: 'Yearly', billingCycle: 'yearly' },
    });
    const renewalJson = await renewalRes.json();
    expect(renewalJson.data.commissionLedger.amountMinor).toBe(30000);

    // A ledger failure must roll back the conversion's customer totals.
    const customerBeforeFailure = await Customer.findOne({ companyId: companyAId, externalCustomerId: 'CUSTOMER_123' }).lean();
    const ledgerFailure = vi.spyOn(CommissionLedger, 'create').mockRejectedValueOnce(new Error('Injected ledger failure'));
    const failedPurchase = await sendS2S(companyASecretKey, {
      eventId: 'PAY_INJECTED_FAILURE', customerId: 'CUSTOMER_123', eventType: 'purchase',
      paymentStatus: 'paid', amountPaid: 1000, currency: 'INR',
    });
    ledgerFailure.mockRestore();
    expect(failedPurchase.status).toBeGreaterThanOrEqual(400);
    const customerAfterFailure = await Customer.findById(customerBeforeFailure._id).lean();
    expect(customerAfterFailure.totalRevenueMinor).toBe(customerBeforeFailure.totalRevenueMinor);
    expect(customerAfterFailure.totalConversions).toBe(customerBeforeFailure.totalConversions);
    const failedEvent = await Conversion.findOne({ companyId: companyAId, eventId: 'PAY_INJECTED_FAILURE' }).lean();
    expect(failedEvent.processingStatus).toBe('failed');
    expect(await CommissionLedger.countDocuments({ conversionId: failedEvent._id })).toBe(0);

    // Multiple paid orders for the same customer must not be resolved by guessing.
    const ambiguousRefund = await sendS2S(companyASecretKey, {
      eventId: 'REF_AMBIGUOUS', customerId: 'CUSTOMER_123', eventType: 'refund',
      paymentStatus: 'partially_refunded', amountPaid: 1000, refundAmount: 500, currency: 'INR',
    });
    expect(ambiguousRefund.status).toBe(422);
    expect(await Conversion.findOne({ companyId: companyAId, eventId: 'REF_AMBIGUOUS' })).toBeNull();
    const unknownOrderRefund = await sendS2S(companyASecretKey, {
      eventId: 'REF_UNKNOWN_ORDER', originalEventId: 'NONEXISTENT_ORDER', customerId: 'CUSTOMER_123',
      eventType: 'refund', paymentStatus: 'refunded', amountPaid: 1000, currency: 'INR',
    });
    expect(unknownOrderRefund.status).toBe(422);
    expect(await Conversion.findOne({ companyId: companyAId, eventId: 'REF_UNKNOWN_ORDER' })).toBeNull();

    // Partial refunds are retained as failed for reconciliation, without a ledger debit.
    const partialRefundPayload = {
      eventId: 'REF_PART_101',
      originalEventId: 'REN_101',
      customerId: 'CUSTOMER_123',
      eventType: 'refund',
      paymentStatus: 'partially_refunded',
      amountPaid: 1000,
      refundAmount: 500,
      currency: 'INR',
    };
    const partialRefundRes = await sendS2S(companyASecretKey, partialRefundPayload);
    expect(partialRefundRes.status).toBeGreaterThanOrEqual(400);
    const failedRefund = await Conversion.findOne({ companyId: companyAId, eventId: 'REF_PART_101' }).lean();
    expect(failedRefund.processingStatus).toBe('failed');
    expect(await CommissionLedger.countDocuments({ conversionId: failedRefund._id })).toBe(0);
    expect((await sendS2S(companyASecretKey, partialRefundPayload)).status).toBe(409);
    const crossTenantRefund = await sendS2S(companyBSecretKey, {
      eventId: 'REF_CROSS_TENANT', originalEventId: 'REN_101', customerId: 'CUSTOMER_123',
      eventType: 'refund', paymentStatus: 'refunded', amountPaid: 1000, currency: 'INR',
    });
    expect(crossTenantRefund.status).toBe(404);
    expect(await Conversion.findOne({ companyId: companyBId, eventId: 'REF_CROSS_TENANT' })).toBeNull();
    const purchaseCredit = await CommissionLedger.findOne({ companyId: companyAId, conversionId: convJson.data.conversion.id, entryType: 'commission_credit' }).lean();
    expect(purchaseCredit.status).not.toBe('reversed');

    // A completed zero-payable order still receives the fixed reward, exactly once.
    const freePayload = { eventId: 'PAY_FREE_FIXED', customerId: 'CUST_FREE_B', eventType: 'purchase', paymentStatus: 'paid', amountMinor: 0, originalPriceMinor: 699000, discountMinor: 699000, currency: 'INR', referralCode: 'NEW500' };
    const free = await sendS2S(companyBSecretKey, freePayload);
    expect(free.status).toBe(200);
    const freeData = (await free.json()).data;
    expect(freeData.commissionLedger.amountMinor).toBe(50000);
    expect(freeData.commissionLedger.status).toBe('pending');
    expect(freeData.commissionLedger.requiresOrderVerification).toBe(true);
    await maturePendingCommissions();
    expect((await CommissionLedger.findById(freeData.commissionLedger.id).lean()).status).toBe('pending');
    const freeRetry = await sendS2S(companyBSecretKey, freePayload);
    expect((await freeRetry.json()).data.idempotent).toBe(true);
    expect(await CommissionLedger.countDocuments({ conversionId: freeData.conversion.id, direction: 'credit' })).toBe(1);

    const approvalRequest = (cookie, evidence = 'Verified company order FREE-123') => approveCommissionRoute(
      makeJsonReq(`/api/companies/commissions/${freeData.commissionLedger.id}/approve`, 'POST', { evidence }, { cookie }),
      { params: Promise.resolve({ id: freeData.commissionLedger.id }) }
    );
    expect((await approvalRequest(affiliateCookie)).status).toBe(403);
    expect((await approvalRequest(companyACookie)).status).toBe(404);
    expect((await approvalRequest(companyBCookie, 'x')).status).toBe(422);
    const approvals = await Promise.all([approvalRequest(companyBCookie), approvalRequest(companyBCookie)]);
    expect(approvals.map((r) => r.status).sort()).toEqual([200, 409]);
    const approvedEntry = await CommissionLedger.findById(freeData.commissionLedger.id).lean();
    expect(approvedEntry.status).toBe('available');
    expect(approvedEntry.ruleSnapshot.manualReview.verificationType).toBe('company_admin_attestation');
    expect(await AuditLog.countDocuments({ companyId: companyBId, action: 'commission.approved', resourceId: String(approvedEntry._id) })).toBe(1);

    // 4. Full refund on Company B conversion
    await sendS2S(companyBSecretKey, {
      eventId: 'PAY_B_1',
      customerId: 'CUST_B_1',
      eventType: 'purchase',
      paymentStatus: 'paid',
      amountPaid: 2000,
      currency: 'INR',
      referralCode: 'RAHULSTOCK',
    });
    const fullRefundB = await sendS2S(companyBSecretKey, {
      eventId: 'REF_B_1',
      customerId: 'CUST_B_1',
      eventType: 'refund',
      paymentStatus: 'refunded',
      amountPaid: 2000,
      refundAmount: 2000,
      currency: 'INR',
    });
    const fullRefundBJson = await fullRefundB.json();
    expect(fullRefundBJson.data.commissionLedger.entryType).toBe('refund_reversal');
    expect(fullRefundBJson.data.commissionLedger.amountMinor).toBe(50000);

    // The transaction views expose only the authenticated tenant or partner's events.
    const companyTransactions = await companyConversionsRoute(makeJsonReq('/api/companies/conversions', 'GET', null, { cookie: companyACookie }));
    expect(companyTransactions.status).toBe(200);
    const companyEvents = (await companyTransactions.json()).data.items;
    expect(companyEvents.some((event) => event.eventId === 'REN_101')).toBe(true);
    expect(companyEvents.some((event) => event.eventId === 'PAY_B_1')).toBe(false);
    expect(companyEvents.find((event) => event.eventId === 'REF_PART_101').processingStatus).toBe('failed');
    const partnerTransactions = await affiliateConversionsRoute(makeJsonReq('/api/affiliates/conversions', 'GET', null, { cookie: affiliateCookie }));
    expect(partnerTransactions.status).toBe(200);
    expect((await partnerTransactions.json()).data.items.some((event) => event.eventId === 'REN_101')).toBe(true);
    expect((await affiliateConversionsRoute(makeJsonReq('/api/affiliates/conversions', 'GET', null, { cookie: companyACookie }))).status).toBe(403);

    // 5. Affiliate saves payout details & requests payout on Company A
    // First add another purchase on Company A so balance >= ₹500 (50000 minor)
    await sendS2S(companyASecretKey, {
      eventId: 'PAY_200',
      customerId: 'CUSTOMER_123',
      eventType: 'purchase',
      paymentStatus: 'paid',
      amountPaid: 2000,
      currency: 'INR',
    });

    const saveBankRes = await updatePayoutDetailsRoute(
      makeJsonReq(
        '/api/affiliates/payout-details',
        'PUT',
        {
          accountHolderName: 'Rahul Creator',
          bankAccountNumber: '987654321012',
          ifsc: 'HDFC0001234',
          upiId: 'rahul@hdfc',
          pan: 'ABCDE1234F',
        },
        { cookie: affiliateCookie }
      )
    );
    expect(saveBankRes.status).toBe(200);

    const payoutReqRes = await requestPayoutRoute(
      makeJsonReq(
        '/api/affiliates/payouts',
        'POST',
        { companyId: companyAId, idempotencyKey: 'payout_key_unique_1' },
        { cookie: affiliateCookie }
      )
    );
    const payoutReqJson = await payoutReqRes.json();
    expect(payoutReqRes.status).toBe(201);
    const payoutId = payoutReqJson.data.payout._id;

    // Duplicate payout request while locked fails (insufficient unlocked balance)
    const dupPayoutRes = await requestPayoutRoute(
      makeJsonReq(
        '/api/affiliates/payouts',
        'POST',
        { companyId: companyAId, idempotencyKey: 'payout_key_unique_2' },
        { cookie: affiliateCookie }
      )
    );
    expect(dupPayoutRes.status).toBe(422);

    // Company B cannot manage Company A's payout (cross-tenant IDOR protection)
    const idorPayoutRes = await companyPayoutActionRoute(
      makeJsonReq(
        `/api/companies/payouts/${payoutId}`,
        'PATCH',
        { action: 'approve' },
        { cookie: companyBCookie }
      ),
      { params: Promise.resolve({ id: payoutId }) }
    );
    expect(idorPayoutRes.status).toBe(403);

    // Company A approves and settles payout with payment reference
    const approveRes = await companyPayoutActionRoute(
      makeJsonReq(
        `/api/companies/payouts/${payoutId}`,
        'PATCH',
        { action: 'approve' },
        { cookie: companyACookie }
      ),
      { params: Promise.resolve({ id: payoutId }) }
    );
    expect(approveRes.status).toBe(200);

    // Cannot mark_paid without paymentReference
    const badPaidRes = await companyPayoutActionRoute(
      makeJsonReq(
        `/api/companies/payouts/${payoutId}`,
        'PATCH',
        { action: 'mark_paid', paymentMethod: 'bank_transfer' },
        { cookie: companyACookie }
      ),
      { params: Promise.resolve({ id: payoutId }) }
    );
    expect(badPaidRes.status).toBe(422);

    const paidRes = await companyPayoutActionRoute(
      makeJsonReq(
        `/api/companies/payouts/${payoutId}`,
        'PATCH',
        {
          action: 'mark_paid',
          paymentMethod: 'bank_transfer',
          paymentReference: 'UTR9988776655',
        },
        { cookie: companyACookie }
      ),
      { params: Promise.resolve({ id: payoutId }) }
    );
    const paidJson = await paidRes.json();
    expect(paidRes.status).toBe(200);
    expect(paidJson.data.payout.status).toBe('paid');
    expect(paidJson.data.payout.settlementEvidence).toBe('manual_recorded');
    expect(paidJson.data.transaction.evidenceType).toBe('manual_recorded');
    expect(paidJson.data.transaction.paymentReference).toBe('UTR9988776655');

    // 6. UPI-only payout details + exact partial payout request (₹1,000 available -> request ₹600, ₹400 remains available)
    const upiOnlyRes = await updatePayoutDetailsRoute(
      makeJsonReq(
        '/api/affiliates/payout-details',
        'PUT',
        {
          accountHolderName: 'Rahul Creator',
          upiId: 'rahul@okaxis',
        },
        { cookie: affiliateCookie }
      )
    );
    expect(upiOnlyRes.status).toBe(200);

    await sendS2S(companyASecretKey, {
      eventId: 'PAY_PARTIAL_300',
      customerId: 'CUSTOMER_123',
      eventType: 'purchase',
      paymentStatus: 'paid',
      amountPaid: 5000, // 20% = ₹1,000 (100000 minor)
      currency: 'INR',
    });

    const partialPayoutRes = await requestPayoutRoute(
      makeJsonReq(
        '/api/affiliates/payouts',
        'POST',
        {
          companyId: companyAId,
          amountMinor: 60000, // Request ₹600 out of ₹1,000
          idempotencyKey: 'payout_partial_unique_1',
        },
        { cookie: affiliateCookie }
      )
    );
    const partialPayoutJson = await partialPayoutRes.json();
    expect(partialPayoutRes.status).toBe(201);
    expect(partialPayoutJson.data.payout.requestedAmountMinor).toBe(60000);

    // Remaining ₹400 is still available in CommissionLedger
    const remainingEntries = await CommissionLedger.find({
      companyId: companyAId,
      affiliateUserId,
      status: 'available',
      payoutRequestId: null,
    }).lean();
    const remainingTotal = remainingEntries.reduce((s, e) => s + e.amountMinor, 0);
    expect(remainingTotal).toBe(40000);
  });

  it('isolates visitor support sessions and restricts replies to super admins', async () => {
    const start = await supportVisitorPost(makeJsonReq('/api/public/support-chat', 'POST', { text: 'Need partner help' }));
    expect(start.status).toBe(200);
    const session = start.cookies.get('gp_support_session');
    expect(session?.httpOnly).toBe(true);
    const sessionHeader = { cookie: `gp_support_session=${session.value}` };
    expect(await Notification.countDocuments({ type: 'support_message', link: '/admin/support-chat' })).toBeGreaterThan(0);
    const emailSpy = vi.spyOn(mailJobs, 'enqueueEmailJob').mockResolvedValue({ delivered: true });
    const emailReq = (body, headers = sessionHeader) => supportEmailRoute(makeJsonReq('/api/public/support-chat/email', 'POST', body, { headers }));
    expect((await emailReq({ action: 'send', email: 'visitor@example.test' }, {})).status).toBe(401);
    const sendCode = await emailReq({ action: 'send', email: 'visitor@example.test' });
    expect(sendCode.status).toBe(200);
    const code = emailSpy.mock.calls[0][0].text.match(/\b(\d{6})\b/)[1];
    expect((await emailReq({ action: 'verify', code: code === '000000' ? '000001' : '000000' })).status).toBe(422);
    expect((await emailReq({ action: 'verify', code })).status).toBe(200);
    expect((await emailReq({ action: 'verify', code })).status).toBe(422);
    const stranger = await supportVisitorGet(makeJsonReq('/api/public/support-chat', 'GET'));
    expect((await stranger.json()).data.conversation).toBeNull();
    const denied = await supportAdminList(makeJsonReq('/api/admin/support-chat', 'GET', null, { cookie: affiliateCookie }));
    expect(denied.status).toBe(403);
    const list = await supportAdminList(makeJsonReq('/api/admin/support-chat', 'GET', null, { cookie: superCookie }));
    const item = (await list.json()).data.items.find((entry) => entry.lastMessage === 'Need partner help');
    expect(item).toBeTruthy();
    const params = { params: Promise.resolve({ id: item._id }) };
    const deniedReply = await supportAdminReply(makeJsonReq('/api/admin/support-chat/' + item._id, 'POST', { text: 'Not permitted' }, { cookie: companyACookie }), params);
    expect(deniedReply.status).toBe(403);
    const reply = await supportAdminReply(makeJsonReq('/api/admin/support-chat/' + item._id, 'POST', { text: 'We can help.' }, { cookie: superCookie }), params);
    expect(reply.status).toBe(200);
    expect((await reply.json()).data.emailNotice).toBe('sent');
    expect(emailSpy.mock.calls[1][0].to).toBe('visitor@example.test');
    expect(emailSpy.mock.calls[1][0].text).not.toContain('We can help.');
    const messages = await supportVisitorGet(makeJsonReq('/api/public/support-chat', 'GET', null, { headers: sessionHeader }));
    const conversation = (await messages.json()).data.conversation;
    expect(conversation.messages.map((message) => message.text)).toEqual(['Need partner help', 'We can help.']);
    expect(conversation.emailVerified).toBe(true);
    expect(JSON.stringify(conversation)).not.toContain('visitor@example.test');
    expect(JSON.stringify(conversation)).not.toContain('tokenHash');
    expect((await emailReq({ action: 'remove' })).status).toBe(200);
    emailSpy.mockRestore();
    const crossOrigin = await supportVisitorPost(makeJsonReq('/api/public/support-chat', 'POST', { text: 'Bad origin' }, { headers: { origin: 'https://example.invalid', ...sessionHeader } }));
    expect(crossOrigin.status).toBe(403);
  });

  it('exposes only active public company details without private data', async () => {
    const details = { description: 'A public description', publicProfile: { benefits: ['Benefit from the company'], plans: [{ name: 'Example plan', price: '₹500 / month', details: 'Example plan details' }] } };
    const denied = await updateCompanySettingsRoute(makeJsonReq('/api/companies/settings', 'PATCH', details, { cookie: affiliateCookie }));
    expect(denied.status).toBe(403);
    const saved = await updateCompanySettingsRoute(makeJsonReq('/api/companies/settings', 'PATCH', details, { cookie: companyACookie }));
    expect(saved.status).toBe(200);
    const company = await Company.findById(companyAId).lean();
    const privateCompany = await Company.findById(companyBId).lean();
    const req = makeJsonReq(`/api/public/companies/${company.slug}`, 'GET');
    const response = await publicCompanyRoute(req, { params: Promise.resolve({ slug: company.slug }) });
    expect(response.status).toBe(200);
    const data = (await response.json()).data.company;
    expect(data.name).toBe(company.name);
    expect(data.program.name).toBeTruthy();
    expect(data.description).toBe('A public description');
    expect(data.benefits).toEqual(['Benefit from the company']);
    expect(data.plans).toEqual([{ name: 'Example plan', price: '₹500 / month', details: 'Example plan details' }]);
    expect(data.businessEmail).toBeUndefined();
    expect(data.contactPerson).toBeUndefined();
    expect(data.mobile).toBeUndefined();
    const privateResponse = await publicCompanyRoute(req, { params: Promise.resolve({ slug: privateCompany.slug }) });
    expect(privateResponse.status).toBe(404);
    await Company.updateOne({ _id: companyAId }, { $set: { status: 'suspended' } });
    const suspended = await publicCompanyRoute(req, { params: Promise.resolve({ slug: company.slug }) });
    expect(suspended.status).toBe(404);
    await Company.updateOne({ _id: companyAId }, { $set: { status: 'active' } });
    const invalid = await publicCompanyRoute(req, { params: Promise.resolve({ slug: '$invalid' }) });
    expect(invalid.status).toBe(404);
  });

  it('paginates public company cards without exposing private or invented terms', async () => {
    const owner = await User.findOne({ role: ROLES.SUPER_ADMIN }).lean();
    const examples = Array.from({ length: 13 }, (_, i) => ({ name: `Public Preview ${i}`, slug: `public-preview-${i}`, website: 'https://example.com', businessEmail: `preview${i}@example.com`, contactPerson: 'Example', mobile: '9999999999', category: 'SaaS', createdBy: owner._id, isPublic: true, status: 'active' }));
    await Company.insertMany(examples);
    try {
      const first = await publicShowcaseRoute(makeJsonReq('/api/public/showcase?page=1', 'GET'));
      const second = await publicShowcaseRoute(makeJsonReq('/api/public/showcase?page=2', 'GET'));
      expect(first.status).toBe(200); expect(second.status).toBe(200);
      const a = (await first.json()).data; const b = (await second.json()).data;
      expect(a.companyPagination.total).toBeGreaterThanOrEqual(14);
      expect(a.companyPagination.totalPages).toBeGreaterThanOrEqual(2);
      expect(a.companies.length).toBe(12);
      expect(b.companies.length).toBeGreaterThan(0);
      expect(new Set([...a.companies, ...b.companies].map((c) => c.id)).size).toBe(a.companies.length + b.companies.length);
      const example = [...a.companies, ...b.companies].find((c) => c.slug.startsWith('public-preview-'));
      expect(example.commissionType).toBeNull(); expect(example.commissionValue).toBeNull();
      expect(example.businessEmail).toBeUndefined();
    } finally { await Company.deleteMany({ slug: { $in: examples.map((c) => c.slug) } }); }
  });

  it('attributes a first purchase from a valid affiliate coupon code', async () => {
    const raw = JSON.stringify({
      eventId: 'PAY_COUPON_400',
      customerId: 'CUSTOMER_COUPON_400',
      eventType: 'purchase',
      paymentStatus: 'paid',
      amountPaid: 1000,
      taxAmountMinor: 0,
      currency: 'INR',
      couponCode: 'RAHUL20',
      customer: { name: 'Coupon Buyer', email: 'coupon.buyer@example.com' },
      plan: { id: 'MONTHLY', name: 'Monthly', billingCycle: 'monthly' },
    });
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = signHmacSha256(companyASecretKey, `${timestamp}.${raw}`);

    const response = await s2sConversionRoute(
      makeJsonReq('/api/v1/s2s/conversions', 'POST', raw, {
        headers: {
          'x-api-key': companyASecretKey,
          'x-growpartner-signature': `t=${timestamp},v1=${signature}`,
        },
      })
    );
    const json = await response.json();
    const customer = await Customer.findOne({
      companyId: companyAId,
      externalCustomerId: 'CUSTOMER_COUPON_400',
    }).lean();

    expect(response.status).toBe(200);
    expect(json.data.conversion.referralCode).toBe('RAHUL20');
    expect(customer.referralCode).toBe('RAHUL20');
    expect(customer.attributionSource).toBe('manual_promo');
    expect(customer.name).toBe('Coupon Buyer');
    expect(customer.email).toBe('coupon.buyer@example.com');
  });
});
