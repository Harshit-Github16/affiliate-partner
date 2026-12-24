# Email verification and tracking provenance

## Account verification

New partner registrations and new company admins start inactive or pending. They must enter an emailed six-digit OTP before the account is active. For invited users, one email contains the invitation link and OTP; both password and OTP are submitted together for activation. Company workspaces created through admin onboarding remain inactive until their admin verifies. Company registration requests are held as pending verification and are only available for super-admin review after business-email OTP verification. These are temporary database records, not active accounts or submitted requests.

Account setup invitation links and OTPs expire after 30 minutes; verification codes for existing pending-verification accounts and company requests expire after 10 minutes. Challenges allow five attempts. Resending invalidates previous account challenges. Older email-verification links no longer activate accounts; request a new OTP. Password reset links do not activate unverified accounts. Verification and activation require a transaction-capable MongoDB deployment. Existing records were not migrated and should be audited separately. SMTP delivery must be configured and tested; a queued message does not prove delivery.

## Event trust boundary

- Browser signup events are tagged `browser_unverified`. A publishable key is public and does not verify customer identity, order, plan or amount. Browser events cannot change the current plan of an existing server-asserted customer.
- A signed company-server signup is tagged `server_asserted`; when it promotes an unverified customer, referral data is re-evaluated from the signed request and stale unverified plan context is removed unless the company server explicitly supplies a plan.
- A signed conversion for an unverified/legacy customer requires a valid server-supplied referral/coupon code or a prior signed signup; otherwise it is rejected. Existing legacy customers are not silently reclassified. Integrators may need to replay a trusted signup or supply an eligible referral code.
- `server_asserted` means only that a request was authenticated as coming from the company's configured integration. It **does not** independently verify identity, payment gateway status, price or actual settlement. The company backend must validate those facts before sending the event.
- Customers originating only in the browser are labelled as awaiting company verification in the affected dashboards; untrusted current-plan context is not displayed as a verified purchase. Previously recorded paid transactions have not been audited or changed by this update.

## Refunds and cancellations

When multiple paid purchases or renewals exist for a customer, a refund or cancellation must provide `originalEventId` of the original paid event. A single unambiguous original order can still be resolved without it for compatibility. Wrong or ambiguous references are rejected before a reversal record is created. Integrators should always supply the original event ID, even when a customer currently has only one order. Existing events are not migrated. Repeated partial refunds, concurrent requests, failed processing and historical reconciliation still need further end-to-end review before relying on this as a complete settlement system.

## Deployment and operational checks

This document does not authorise deployment. Before a controlled rollout, test verification delivery and resend, legacy account impact, partner and company onboarding, browser-to-server signup handoff, signed purchase verification, deduplication, refunds, queue outages and reconciliation in an isolated environment. Email provider credentials, payment provider credentials and production customer data must not be placed in documentation or chat.
