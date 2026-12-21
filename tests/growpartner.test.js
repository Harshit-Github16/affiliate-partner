import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import { NextRequest } from 'next/server';

process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/growpartner_test';
process.env.ENCRYPTION_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
process.env.AUTH_SECRET = 'test-auth-secret-key';
process.env.NODE_ENV = 'test';

import { connectDB } from '@/lib/mongodb';
import { hashPassword } from '@/lib/auth';
import { generateTotpSecret, getCurrentTotpCode, signHmacSha256 } from '@/lib/crypto';
import { ROLES, SESSION_COOKIE_NAME, USER_STATUS } from '@/lib/constants';
import {
  CommissionLedger,
  Company,
  Conversion,
  Customer,
  PayoutRequest,
  ReferralCode,
  User,
} from '@/models';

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

import { POST as directAddAffiliateRoute, GET as companyAffiliatesRoute } from '@/app/api/companies/affiliates/route';
import { POST as reviewApplicationRoute } from '@/app/api/companies/applications/[id]/review/route';
import { GET as companyDashboardRoute } from '@/app/api/companies/dashboard/route';
import { POST as createCommissionRuleRoute } from '@/app/api/companies/commissions/rules/route';
import { PATCH as companyPayoutActionRoute } from '@/app/api/companies/payouts/[id]/route';

import { POST as affiliateApplyRoute } from '@/app/api/affiliates/applications/route';
import { GET as affiliateExploreRoute } from '@/app/api/affiliates/explore/route';
import { GET as affiliatePartnershipsRoute } from '@/app/api/affiliates/partnerships/route';
import { PUT as updatePayoutDetailsRoute } from '@/app/api/affiliates/payout-details/route';
import { POST as requestPayoutRoute } from '@/app/api/affiliates/payouts/route';

import { POST as sdkValidateRoute } from '@/app/api/tracking/validate/route';
import { POST as sdkAttributionRoute } from '@/app/api/tracking/attribution/route';
import { POST as signupTrackingRoute } from '@/app/api/v1/tracking/signup/route';
import { POST as s2sConversionRoute } from '@/app/api/v1/s2s/conversions/route';

function makeJsonReq(url, method, body = null, { cookie = null, headers = {} } = {}) {
  const init = {
    method,
    headers: {
      'content-type': 'application/json',
      host: 'localhost:3000',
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

  it('supports direct active affiliate registration, password reset, and multi-company partnerships', async () => {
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
    expect(regJson.data.user.status).toBe(USER_STATUS.ACTIVE);
    expect(extractSessionCookie(regRes)).toBeTruthy();
    affiliateUserId = regJson.data.user.id;

    // Can log in immediately without email verification
    const immediateLogin = await loginRoute(
      makeJsonReq('/api/auth/login', 'POST', {
        email: 'rahul@creator.in',
        password: 'Partner@12345',
      })
    );
    expect(immediateLogin.status).toBe(200);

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
      })
    );
    expect(claimRes.status).toBe(200);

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
    const sendS2S = async (secretKey, bodyObj) => {
      const raw = JSON.stringify(bodyObj);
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

    // 1. Purchase on Company A: ₹1,000 @ 20% = ₹200 (20000 minor)
    const convRes = await sendS2S(companyASecretKey, {
      eventId: 'PAY_100',
      customerId: 'CUSTOMER_123',
      eventType: 'purchase',
      paymentStatus: 'paid',
      amountPaid: 1000,
      currency: 'INR',
      plan: { id: 'YEARLY', name: 'Yearly', billingCycle: 'yearly' },
    });
    const convJson = await convRes.json();
    expect(convRes.status).toBe(200);
    expect(convJson.data.commissionLedger.amountMinor).toBe(20000);

    // Idempotent duplicate eventId does not double-credit
    const dupConvRes = await sendS2S(companyASecretKey, {
      eventId: 'PAY_100',
      customerId: 'CUSTOMER_123',
      eventType: 'purchase',
      paymentStatus: 'paid',
      amountPaid: 1000,
      currency: 'INR',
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

    // 3. Partial refund of ₹500 on the ₹1,000 renewal -> reverses 50% of 30000 = 15000 minor
    const partialRefundRes = await sendS2S(companyASecretKey, {
      eventId: 'REF_PART_101',
      customerId: 'CUSTOMER_123',
      eventType: 'refund',
      paymentStatus: 'partially_refunded',
      amountPaid: 1000,
      refundAmount: 500,
      currency: 'INR',
    });
    const partialRefundJson = await partialRefundRes.json();
    expect(partialRefundJson.data.commissionLedger.entryType).toBe('partial_refund_reversal');
    expect(partialRefundJson.data.commissionLedger.amountMinor).toBe(15000);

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

  it('attributes a first purchase from a valid affiliate coupon code', async () => {
    const raw = JSON.stringify({
      eventId: 'PAY_COUPON_400',
      customerId: 'CUSTOMER_COUPON_400',
      eventType: 'purchase',
      paymentStatus: 'paid',
      amountPaid: 1000,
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
