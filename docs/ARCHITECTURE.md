# GrowPartner Architecture & System Design

## 1. Overview
GrowPartner is a multi-tenant Affiliate & Influencer Partnership Management SaaS built as a single unified Next.js App Router application (`src/`).

## 2. Roles & Tenant Isolation
- **`super_admin`**: Global platform governance. Creates companies, provisions Company Admins, activates/suspends companies, monitors all affiliates, conversions, commissions, payouts, audit logs, and platform reports.
- **`company_admin`**: Strictly scoped to `session.companyId`. Manages company programs, direct affiliate invitations, applications, commission rules, referral/promo codes, coupons, conversions, payout obligations, SDK/API keys, integration logs, and company settings.
- **`affiliate`**: Cross-company partner/influencer identity. Independently registers, explores active companies, applies to programs, accepts direct invitations, maintains separate partnerships/codes/commission rules per company, tracks referrals/conversions, and requests payouts.

## 3. Database Relationships (MongoDB + Mongoose)
- `User` (1) <-> (0..1) `AffiliateProfile` (for `affiliate` role)
- `User` (N) -> (1) `Company` (for `company_admin` role via `companyId`)
- `Company` (1) -> (N) `CompanyProgram`, `CommissionRule`, `Partnership`, `AffiliateApplication`, `ReferralCode`, `ReferralAttribution`, `Customer`, `Conversion`, `CommissionLedger`, `Coupon`, `PayoutRequest`, `PayoutTransaction`, `ApiKey`, `IntegrationLog`
- `Partnership`: unique `(companyId, affiliateUserId)` bridging an affiliate and a company with per-partnership commission overrides and status.
- `ReferralCode`: unique `(companyId, code)` bound to a `Partnership` so one affiliate can have `RAHUL20` at Company A and `RAHULSTOCK` at Company B.
- `Customer`: unique `(companyId, externalCustomerId)` preserving permanent attribution to the winning affiliate/partnership.
- `Conversion`: unique `(companyId, eventId)` for idempotent S2S processing with frozen `commissionRuleSnapshot`.
- `CommissionLedger`: immutable append-only financial entries in integer minor currency units (`amountMinor`, `tdsMinor`, `netAmountMinor`) with `idempotencyKey`. Refunds create reversal entries rather than mutating historical credits.

## 4. Security Architecture
- Passwords hashed with **Argon2id**.
- Sessions stored as random 256-bit opaque tokens (SHA-256 hashed in Redis + MongoDB `Session` TTL collection) delivered via `HttpOnly`, `SameSite=Lax` cookies (`gp_session`).
- Privileged TOTP MFA (RFC 6238) supported for `super_admin` and `company_admin`.
- Sensitive financial fields (bank account, IFSC, UPI, PAN), MFA secrets, and S2S signing secrets encrypted at rest with **AES-256-GCM**.
- S2S conversion API (`/api/v1/s2s/conversions`) verified with `X-API-Key` + `X-GrowPartner-Signature` (`t=<unix>,v1=<hmac_sha256>`) + 5-minute replay window + `eventId` idempotency.
- Rate limiting via Redis sliding window (with in-memory fallback for standalone test execution).

## 5. API Response Standard
All internal API endpoints return:
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```
Error responses return `{ "success": false, "message": "...", "data": null }` with accurate HTTP status codes (`400`, `401`, `403`, `404`, `409`, `422`, `429`, `500`).
