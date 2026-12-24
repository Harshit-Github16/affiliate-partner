# GrowPartner: Pending Features and Implementation Checklist

**Last reviewed:** 22 December 2026  
**Purpose:** A practical backlog for the existing GrowPartner project. Items below are pending, incomplete, or require verification; they are not claims that the feature is production-ready.

Priority: **P0** = needed for a reliable controlled pilot; **P1** = next product milestone; **P2** = expansion. Priorities are proposed, not fixed deadlines.

## 1. Email confirmation, OTP and account security

Current code contains an email-verification endpoint and page, password reset, invitation mechanisms and authenticator-based MFA. These pieces are not equivalent to a complete email OTP onboarding flow. In particular, current account creation and some login paths can mark email as verified without proof of mailbox ownership. This requires correction before relying on verification status.

- [ ] **P0 — Decide verification method:** email OTP, signed verification link, or both; define which actions require verification and how existing users will be migrated.
- [ ] **P0 — Verify company email ownership:** send a challenge to the nominated email during company request/admin setup; show pending verification until successfully completed. Do not treat super-admin approval or password creation as email verification.
- [ ] **P0 — Verify partner email ownership:** require a verified email before allowing sensitive actions; decide whether discovery or applications can be used before verification.
- [ ] **P0 — OTP/link lifecycle:** expiry, one-time use, resend cooldown, attempt limits, rate limits, invalidation on email change and clear error messages; never log codes or raw tokens.
- [ ] **P0 — Account activation and recovery:** securely create a company admin from an approved request without duplicates; ensure only the authorised email owner can activate and reset access. Decide owner-selected password at request time versus invitation setup.
- [ ] **P0 — Email delivery:** configure an appropriate sender/provider and domain authentication, production credentials, worker/queue, retry and failure alerts. Verify invite, verification and password-reset email delivery end to end.
- [ ] **P0 — Remove unsafe shortcuts:** review development/demo login credentials and seeding behavior; disable insecure defaults in production. Keep generic responses for login/reset to reduce account enumeration.
- [ ] **P1 — Security controls:** encourage or require MFA for privileged users, support session/device revocation and audit sensitive account changes.

**Acceptance:** A new company admin and partner cannot obtain a verified status without proving mailbox access. Expired/reused challenges fail; delivery failures are observable; no secret or OTP appears in logs.

## 2. Company onboarding and administration

- [ ] **P0 — Complete approval/setup lifecycle:** approved requests must be distinguishable from provisioned companies; setup must be idempotent and recoverable after a partial failure. Preserve links between a request, company and admin rather than relying solely on matching names or emails.
- [ ] **P0 — Existing requests:** provide a reviewed, audited way to link an already-created company to its prior request; avoid automatic linking of ambiguous matches or duplicate creation.
- [ ] **P0 — Company login:** document and verify account creation, admin email, setup invitation/password, activation, reset and sign-in. Confirm what happens when an email already belongs to another account.
- [ ] **P0 — Terms:** present lawyer-reviewed company and partner terms, capture versioned acceptance by an authorised person and retain acceptance time and relevant audit evidence. Current payment notice is informational, not a complete acceptance flow.
- [ ] **P1 — Company configuration:** program setup checklist, visibility, attribution window, commission rules, supported partner countries and payout methods.
- [ ] **P1 — Demo workflow:** notify the team about new demo requests; record follow-up and outcome. If scheduling is desired, integrate a calendar and handle time zones, cancellation and rescheduling. A submitted request is not a booked appointment.

## 3. Partner onboarding and eligibility

- [ ] **P0 — Profile completeness:** collect and validate name, contact information, partner type, category and relevant website/social channels before the company assigns a code.
- [ ] **P0 — Cross-border eligibility:** collect country of residence, tax residency, payout country, currency and preferred payout method where relevant; nationality alone is insufficient. Show companies the details needed to assess eligibility without exposing unnecessary sensitive data.
- [ ] **P0 — Approval and terms:** show program commission, payout conditions, refund rules and company review status before a partner promotes the offer.
- [ ] **P1 — Partner experience:** application status and notifications, profile updates, support contact and clear explanations for rejected or incomplete applications.
- [ ] **P1 — Verification/KYC design:** decide the responsible party and provider, data minimisation, access controls and retention before collecting identity documents.

## 4. Tracking, SDK and integrations

- [ ] **P0 — Trusted sale verification:** have the company backend verify order, payment state, amount, currency and customer against its payment/order source before sending a signed server event. Browser prices and events are not payment proof.
- [ ] **P0 — Browser signup hardening:** current publishable-key signup data can be client supplied. Design a verified server-side identity path and prevent unverified events from presenting fake customers or poisoning attribution.
- [ ] **P0 — Attribution integrity:** test first/last-click rules, coupon priority, code expiry, cross-company isolation, consent, login/signup association and direct coupon use. Decide behavior after cookie expiry and for returning customers.
- [ ] **P0 — Accurate pricing:** display verified original price, discount, payable amount, currency and plan with provenance. Handle zero-value orders explicitly and do not treat client-supplied plan data as a paid purchase.
- [ ] **P0 — Idempotency and reversals:** test duplicate events, refunds, partial refunds, cancellations, out-of-order events and two purchases for the same customer; reconcile against the correct original order.
- [ ] **P0 — Reliable integration delivery:** verify the sender's persistence/retry strategy and build diagnostics/reconciliation for delivery failure. Avoid claiming events are guaranteed when only best-effort calls exist.
- [ ] **P1 — Simple developer integration:** package a supported server SDK with signing, stable event IDs, retry guidance, example apps and versioned API docs. Keep secrets server-side.
- [ ] **P1 — Test mode and diagnostics:** sandbox/test credentials, sample events, setup health, failure reasons and a safe reconciliation flow.
- [ ] **P1 — Coupon auto-apply:** provide checkout integration instructions; each company must validate and apply its coupon in its own trusted checkout.
- [ ] **P1 — Nifty integration review:** inspect actual auth/payment backend, verify payment sources, consolidate duplicated frontend hooks where safe and regression-test all gateway and zero-order paths.

## 5. Commission, payout and disputes

- [ ] **P0 — Decide business rules:** fixed commission eligibility for zero-value sales, percentage basis, renewal handling, refunds and commission adjustments.
- [ ] **P0 — 48-hour workflow:** after verified sale show locked commission, permit company review, prevent withdrawal during the lock, pause disputed cases and auto-approve undisputed entries after 48 hours. This is not currently implemented.
- [ ] **P0 — Durable processing:** use reliable scheduling, idempotent transitions, audit logs, restart recovery and monitoring; prevent duplicate approval and payout.
- [ ] **P0 — Payment obligations:** define the company payment deadline, due-date basis, reminders, overdue escalation and payable balance. Show “Approved · Payment pending” separately from actual settlement.
- [ ] **P0 — Disputes:** require reason and supporting information, retain evidence, notify both sides, assign an owner and set resolution rules. Refunds and cancellations must follow the actual order.
- [ ] **P1 — Non-payment policy:** define restrictions, advance/security deposit triggers and manual overrides; have counsel review terms. A legal notice or dashboard status cannot guarantee payment.
- [ ] **P1 — Settlement:** select a permitted payout arrangement, define who initiates transfers, reconcile provider/bank confirmations and handle failed or reversed payments. The current recorded payment reference is not an automated bank transfer.
- [ ] **P2 — International payouts:** choose supported countries and an authorised bank/provider; address payout account details, FX, fees, KYC, tax, sanctions screening, reporting and settlement/reversal. Current international account storage does not enable payout execution.

## 6. Working chatbot and support

Current website widget is a labelled **preview**; it does not send messages or connect to a support team. The rotating floating button includes back-to-top and chat interactions and needs usability/accessibility review.

- [ ] **P1 — Define support model:** choose live-agent inbox, FAQ assistant, automated chatbot or a combination; define operating hours and human escalation.
- [ ] **P1 — Make messaging functional:** message input, delivery and failure states, conversation history, agent inbox, assignment, status and follow-up. Do not imply an agent is online when none is available.
- [ ] **P1 — Privacy and safety:** disclose whether messages are stored and whether an external AI/provider receives them; obtain any required consent, minimise sensitive data, define retention/deletion and control staff access.
- [ ] **P1 — Bot quality:** approved knowledge base, clear limitation messaging, unanswered-question fallback to a person, abuse/rate controls and testing for inaccurate responses. Do not claim AI capability until it is implemented and reviewed.
- [ ] **P1 — Entry points:** working demo link, partner support and company support routes; ensure keyboard, screen-reader, mobile and reduced-motion support.
- [ ] **P2 — Analytics:** measure resolution, unanswered questions, handoffs and response time without collecting unnecessary personal information.

**Acceptance:** A visitor can send a message, see an accurate delivery state and reach a defined support channel; a responsible operator can respond and close the conversation.

## 7. Notifications and communication

- [ ] **P0 — Transactional email:** verification, invitations, password reset and delivery monitoring.
- [ ] **P1 — Company and partner updates:** request submitted/reviewed, application decision, referral or commission status, payout request, dispute, due date and overdue alerts.
- [ ] **P1 — Demo notifications:** notify super admins when a demo request is created and support follow-up; keep request status auditable.
- [ ] **P1 — Delivery controls:** preferences for optional messages, retries, failures, duplicates, templates, unsubscribe requirements where applicable and safe handling of user-provided content.

## 8. Paid SaaS, marketing and website

- [ ] **P1 — Company billing:** choose plans and pricing, integrate subscriptions and invoices, define trial, tax, upgrades, cancellation and failed-payment handling. Website plan cards are not a billing system.
- [ ] **P1 — Public trust:** replace illustrative reviews and placeholder brands with verified, permissioned material; do not show made-up endorsements as real.
- [ ] **P1 — Real social links:** add verified GrowPartner profile URLs; current footer icons are placeholders.
- [ ] **P1 — Policy pages:** lawyer-reviewed privacy, terms, cookie/consent and support contact details.
- [ ] **P2 — Growth:** referral campaigns for companies and partners, partner discovery, case studies, SEO and educational material based on validated results.

## 9. Operations, security and release readiness

- [ ] **P0 — Environment and secrets:** separate development/test/production; rotate exposed secrets; never commit `.env.local`, credentials or payment details.
- [ ] **P0 — Secure tenant boundaries:** test all company/affiliate/super-admin routes, company visibility and access to payout data. Use least privilege and audit sensitive operations.
- [ ] **P0 — Background processing:** ensure the worker actually starts in the deployment environment; verify Redis, queues, delivery retries, maturity scheduling, alerts and recovery after downtime.
- [ ] **P0 — Data integrity:** database indexes, backups and restore drills, idempotent financial changes, concurrency and partial-failure recovery. Test against a deployment equivalent to production.
- [ ] **P0 — Observability:** health/readiness, actionable logs with sensitive-data redaction, metrics, alerts and incident ownership.
- [ ] **P0 — Quality:** meaningful API and UI tests for verification, access, integrations, commissions, payouts, refunds, error states and accessibility. Run an end-to-end real pilot before broad launch.
- [ ] **P1 — Documentation:** maintain source-of-truth API contracts, versioning, user guides, integration troubleshooting and customer support procedures.

## 10. Decisions to make before implementation

1. Email OTP or verification link, and which company/partner actions must wait for verification?
2. Company request password at submission or post-approval verified invitation? How should existing requests and existing accounts be handled?
3. Payment deadline after commission approval, reminder schedule, dispute cutoff and responsible operator?
4. When should company promotions be paused or a deposit requested? Who can override it?
5. How should 100%-discount/zero-value orders and post-payout refunds affect fixed and percentage commission?
6. Which payment countries, currencies, provider and legal/funds-flow model should the first launch support?
7. Chatbot scope: live support, FAQ assistant or AI; which provider, privacy rules and human handoff?
8. Which company segment and subscription prices should be tested first?

For sequencing and business context, see [Product documentation and roadmap](PRODUCT_ROADMAP.md).
