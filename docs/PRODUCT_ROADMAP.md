# GrowPartner: Product Documentation and Roadmap

**Status:** Working product and planning document  
**Last reviewed:** 22 December 2026  
**Audience:** Founders, product, engineering, operations and pilot companies

This document describes the current repository and the proposed next steps. A planned feature is not a promise that it is already available. Confirm acceptance criteria, commercial terms and legal requirements before launching.

For the detailed work list, see [Pending features and implementation checklist](PENDING_FEATURES.md). It covers email and OTP verification, company onboarding, chatbot, tracking, payments and launch operations, including priority and current limitations.

## 1. Product vision

GrowPartner helps companies run affiliate and creator programs and helps partners discover suitable programs, share referral links or codes, and follow attributed customers, sales and commissions.

Start with an India-focused pilot in a narrow category such as SaaS or fintech tools. Expand categories only when tracking, partner support and payment operations are reliable. The initial product is both company-side program software and a curated partner marketplace; the marketplace should not imply a large verified network before one exists.

### Customer value

| Audience | Need | GrowPartner value |
| --- | --- | --- |
| Company | Recruit and manage partners and understand attributable sales | Company workspace, codes, applications, tracking and reports |
| Affiliate or creator | Discover relevant companies and understand earnings | Partner workspace, programs, referral links, customers and commissions |
| Super admin | Operate the platform and support both sides | Company onboarding, requests, platform reports and administration |

## 2. Current implementation snapshot

The repository is a Next.js App Router application with route handlers, MongoDB/Mongoose, Redis/BullMQ, React Query, Tailwind and Recharts. Payout credentials are encrypted at rest by existing code. A background worker is intended to process email and commission maturity jobs; deployment and execution must be verified for the target environment.

| Capability | Current status | Important limitation |
| --- | --- | --- |
| Company requests | Request form, admin review and approved-request setup are present | Approval and account provisioning are separate; setup and invitations need end-to-end validation |
| Company and partner accounts | Role-based dashboards, partner registration and company admin provisioning exist | Review real onboarding, email delivery, access recovery and tenant isolation before launch |
| Public/private companies | Visibility setting and discovery filtering are present | Validate all direct URLs and APIs against intended access rules |
| Partner relationships | Applications, invitations, partnerships and company-specific referral codes exist | Review duplicate handling and profile completeness before assigning codes |
| Referral tracking | Browser SDK captures referral codes and stores attribution with an expiry | Browser data and publishable keys are not proof of a real customer, sale or price |
| Signup and conversion | Browser and signed server-to-server endpoints exist; paid conversions can create commission entries | Payment verification must happen at the company backend or another trusted source; Nifty's production implementation has not been independently verified here |
| Plan and pricing details | Supported in tracking and dashboard data | Client-provided prices are untrusted; show verified order values separately from unverified context |
| Commissions | Fixed and percentage rules, ledger entries and configurable hold period exist | Fixed 48-hour review, disputes and deadline-based auto-approval are not yet implemented; current default hold is zero |
| Payouts | Partner payout requests and manual approval/status recording exist | Recording a payment reference does not initiate or prove a transfer; no payment guarantee |
| International partners | International bank details can be stored encrypted | International payout requests are blocked; no cross-border payment provider is integrated |
| Demo requests | Public request form and super-admin inbox exist | This is not automated calendar booking or a confirmed appointment |
| Website | Pricing, illustrative testimonials, demo request and chat preview are present | Sample reviews and chat preview must remain clearly labelled; published prices require commercial validation |

## 3. Roles and access

### Super admin

Review company and demo requests; provision companies and company administrators; manage company status and visibility; monitor platform reports, users, commissions and payout records. Super admin should have an operational escalation view for payment disputes and overdue balances in a future release.

### Company admin

Manage the company's own programs, partner applications, codes, customers, conversions, commissions, payout requests and integrations. Access to company resources must be scoped on the server by the authenticated company identity, not a client-supplied company ID alone.

### Affiliate, influencer or creator

Register and maintain a profile; discover eligible public companies; apply to programs or receive invitations; obtain an approved company's link/code; view attributed customers, conversion and commission records; submit eligible payout requests.

## 4. Lifecycle and business rules

### Company onboarding: current and target

1. A company submits the public registration request.
2. Super admin reviews and approves or rejects the request.
3. An approved request appears in the setup-pending list. Super admin completes company/admin details and provisions the account. Setup can use a password or invitation under the existing creation flow.
4. Company admin signs in, reviews settings, configures the program and completes integration.

**Target:** Make the approval-to-setup journey clear, idempotent and auditable, with a reliable recovery path for partially provisioned accounts. Decide whether the company owner sets a password at request time or receives a verified setup invitation. Existing accounts should not be recreated merely because a request is approved.

### Partner and promotion

1. Partner creates an account and completes their profile.
2. Partner applies to a public program, or a company invites them.
3. Company reviews the application and sets partner commission terms and a code.
4. Partner shares a link/code. The customer visits or enters the code.
5. A verified company-side signup/purchase event is associated with the attributed partner.

**Target:** Before promotion approval, require appropriate identity, country of residence, tax residency, payout country, preferred payout method and profile details. Nationality alone does not determine residency, tax or payment eligibility. Collect sensitive information only when needed and restrict access.

### Attribution and checkout

- Company settings include an attribution window in days; the SDK uses the expiry returned by the attribution service when storing the referral code.
- A stored code is attribution context, not an automatically validated checkout discount. The company's checkout must read the code, validate eligibility on its backend, and apply its own pricing rules.
- The publishable project key is expected to be visible in the browser. It is not a secret and cannot prove a signup, order, price or payment.
- The current browser signup endpoint accepts a publishable key. Treat its data as untrusted until the company verifies the customer; protect against fraudulent attribution and poisoned plan data.
- Purchase/renewal events for commission must originate from a company server after it verifies the order and payment. Never expose the secret API key in the browser.
- Refund and cancellation events can provide `originalEventId` for the original paid purchase or renewal. When more than one paid order exists for a customer, this reference is required; ambiguous events are rejected instead of guessing. Integrators should send it for every reversal. Historical reversals, repeated partial refunds and failure recovery still require end-to-end reconciliation testing.
- Scope and report currency and money units explicitly: monetary `*Minor` fields are integer minor units (for INR, paise). Do not mix currencies in a single total without conversion rules.

### Commissions: current versus target

Current code calculates commissions from a resolved company/partnership rule for eligible paid purchase/renewal events. Fixed values and percentages are represented in the project's minor-unit/basis-point conventions. A configurable `commissionHoldDays` can leave entries pending until the worker matures them; its default is currently zero. The rule snapshot and event identifiers help with attribution and idempotency. Actual refunds and partial refunds require thorough reconciliation tests before production use.

**Proposed target flow—not implemented:**

1. On verified paid sale, create a commission in **Locked** state, visible to the partner, for 48 hours.
2. Company may review/approve during that period; approval does not unlock money early. A valid dispute, refund or cancellation pauses/reverses it with a reason and audit trail.
3. After 48 hours, automatically approve undisputed eligible commission if no manual action was taken.
4. Show **Approved · Payment pending** and include it in the company's payable balance. Approval is not proof that funds were transferred.
5. Track a payment due date, reminders and overdue escalation to super admin. Restrictions and deposit requirements need documented rules and an operator override.

**Decisions still needed:** payment deadline after approval; reminder timing; dispute evidence and resolution deadline; restrictions on promotions; when and how an advance/security deposit is requested; treatment of existing records; exact fixed commission behavior on zero-value orders; timing and rules for refunds after payout. Do not enable auto-approval without durable scheduling, duplicate protection and recovery after outages.

### Payouts and trust

Currently, a partner can request eligible available balances, and an authorised actor can update payout status and record an external payment reference. GrowPartner does not currently guarantee settlement or verify bank transfers automatically. A legal notice or account restriction alone cannot guarantee recovery.

For the target product, agree company payment deadlines and terms, provide reminders and an escalation workflow, maintain a transparent dispute history, and evaluate provider-supported company-funded balances for higher-risk programs. Do not call a balance escrow or guarantee payment without the necessary legal and provider arrangement. Have qualified counsel review company terms, partner terms, privacy/consent and the proposed funds flow.

For cross-border payouts, determine residence, tax residency, destination, currency and provider/bank support; assess identification, FX, fees, withholding, reporting and applicable local laws with a qualified professional. Saving international account information does not enable an international transfer.

## 5. Integration reference

### Minimal conceptual integration

1. Add the GrowPartner browser SDK on the company's site to capture referral context.
2. Connect authenticated signup/customer identity on the company's trusted backend. Browser events are untrusted hints.
3. Connect a verified payment success event on the backend; include a stable unique order/event ID, customer ID, verified amounts, currency, plan and relevant referral/coupon information.
4. Connect refund and cancellation events when applicable. For automatic discounts, explicitly integrate the company's checkout validation and application flow.

Exact integration points depend on the company's architecture and number of authentication/payment paths. A browser script alone cannot verify a successful payment. The Nifty integration discussed separately involved multiple auth and gateway paths; inspect the actual repository before deciding which changes can be safely consolidated.

### Current endpoint map

| Endpoint | Caller / purpose | Trust boundary |
| --- | --- | --- |
| `GET /sdk/v1.js` | Browser tracking script | Public script; captures referral context |
| `POST /api/tracking/validate` | Browser code validation | Publishable key; not payment proof |
| `POST /api/tracking/attribution` | Browser referral and optional plan context | Publishable key; client content is untrusted |
| `POST /api/v1/tracking/signup` | Browser signup attribution | Publishable key; customer identity is not independently proven |
| `POST /api/v1/s2s/signup` | Company server signup event | Secret key and signed raw request required |
| `POST /api/v1/s2s/logins` | Company server login event | Secret key and signed raw request required |
| `POST /api/v1/s2s/conversions` | Company server purchase, renewal, refund or cancellation | Secret key and signed raw request required; company must verify payment |

The server endpoint requires `X-API-Key` and `X-GrowPartner-Signature`, with a timestamp and a signature over the exact raw request body. Event IDs should be stable and unique per company/payment event. Preserve retry safety and verify behavior under duplicate and out-of-order deliveries. Do not put actual credentials or production customer data in documentation.

**Integration roadmap:** publish maintained server SDKs and examples; provide a local sandbox, test keys and event diagnostics; evaluate provider integrations; introduce a retryable delivery/outbox pattern on the company side; document consent and browser storage behavior. Never assume all gateway events are verified until the implementation is tested.

## 6. Prioritised roadmap

Dates below are indicative phases, not commitments. Dependencies and acceptance criteria determine release readiness.

### Phase 0 — Stabilise and secure the pilot (P0)

- Complete safe company request → setup → account activation and recovery, including duplicate and partial-failure handling.
- Implement and enforce verified email ownership for company and partner onboarding, including the agreed OTP or verification-link flow; test resend, expiry, abuse protection and delivery failures.
- Verify tenant boundaries, private-company discovery, password resets, invite delivery and API key lifecycle. Rotate any secret known to have been shared.
- Separate untrusted browser activity from verified customer and payment records; reconcile order ID, actual paid amount, code and company identity at the trusted source.
- Test idempotency, refund matching, zero-value orders, retry failures and out-of-order events. Establish backups, monitoring, audit and a documented recovery procedure.
- Deploy and verify the worker and Redis operation; add health checks and alerts. Run a full real pilot from referral to verified purchase and externally confirmed payout.
- Remove or clearly identify placeholder brands, ratings and reviews. Never present illustrative testimonials as real customer endorsements.

**Exit:** One pilot company completes real signup, purchase, commission and payment reconciliation without exposing secrets or duplicating credits. Failures have an owner and recovery path.

### Phase 1 — Partner trust and payment operations (P0/P1)

- Implement partner profile completeness and company review of eligible countries and payout methods.
- Specify and implement the 48-hour locked/review/dispute/auto-approval workflow, with a durable scheduler, audit log and partner-visible dates.
- Add company payable balance, approved/payment-pending distinction, agreed due date, reminders and super-admin overdue dashboard.
- Add evidence-backed disputes and controlled promotion restrictions; specify deposit/advance conditions before building enforcement.
- Integrate or formalise a compliant settlement process; record actual transfer confirmation separately from admin-entered status.

**Exit:** A partner can follow a sale through locked, approved, payment pending and verified settlement; disputed, failed and overdue cases have an operational owner.

### Phase 2 — Easy integrations and company activation (P1)

- Publish a documented server SDK with supported runtimes, request signing, stable event IDs, error handling and safe retry guidance.
- Add test-mode projects, sample events, self-service integration checks, detailed event diagnostics and a replay/reconciliation workflow.
- Identify common company-side payment confirmation hooks before consolidating the Nifty integration; remove duplicate wiring only after regression tests pass.
- Add onboarding checklist, program setup guidance, company invite and controlled demo follow-up.

**Exit:** A pilot developer can complete integration using the guide, prove a test purchase/refund, and diagnose failures without access to GrowPartner source code.

### Phase 3 — Marketplace and paid SaaS (P1/P2)

- Launch curated company program listings with clear terms, partner fit, commission, eligibility and payout expectations.
- Add company billing, subscriptions, invoices, plan limits and cancellation flows only after the pricing model is approved. Website pricing is a hypothesis, not implemented SaaS billing.
- Improve partner discovery, notifications, support tickets and demonstrable company payment history once sufficient verified data exists.
- Replace the labelled chat preview with a working support experience only after choosing support ownership, escalation, consent and data-retention rules; see the detailed pending checklist.
- Add commercial analytics, consent controls, accessibility, operational dashboards and incident response.

**Exit:** A company activates, pays a subscription and runs a partner program; partners understand terms and receive support with measurable retention.

### Phase 4 — Cross-border and scale (P2)

- Select an authorised payout/banking partner and supported countries. Design FX, fees, compliance, identity, tax reporting, failure handling and reconciliation.
- Add provider-confirmed settlement, delivery retry/dead-letter handling, tenant-level reliability metrics and scalable database indexes.
- Expand payment/provider integrations based on actual customer demand.

**Exit:** Supported international cases complete compliant end-to-end test settlements; unsupported corridors are clearly blocked.

## 7. Go-to-market plan

### First 90 days: indicative targets

| Period | Goal | Suggested target, not a forecast |
| --- | --- | --- |
| Days 1–30 | Stabilise tracking and onboard a focused pilot | 2 pilot companies; test full lifecycle with each |
| Days 31–60 | Recruit relevant creators and run controlled campaigns | 3–5 companies and 20–30 relevant partners |
| Days 61–90 | Validate outcomes and willingness to pay | 1–2 paying companies and one consented, evidence-backed case study |

Acquire companies through founder outreach, SaaS/fintech communities, agencies and existing relationships. Offer a time-limited assisted pilot with explicit support boundaries. Invite companies' existing affiliates first, then recruit relevant creators through direct outreach. Do not promise specific sales or guaranteed earnings.

Measure activation and retention rather than registration alone: completed integrations, active programs, partners who share links, verified paid orders, attribution accuracy, dispute rates, time to payment and companies retained. Record definitions, data source and owner for each metric.

## 8. Launch checklist

- [ ] Company and partner journeys work on desktop and mobile, including email and account recovery.
- [ ] Tenant access, private visibility and privileged actions are tested at API level.
- [ ] Publishable and secret keys have correct boundaries; no credentials in client code or sample data.
- [ ] Payment verification, duplicate events, refunds and attribution are reconciled against the company source.
- [ ] Commission and payout status labels correspond to actual states; no unverified transfer is described as paid automatically.
- [ ] Worker, database backups, alerting, log retention, incident response and recovery are tested.
- [ ] Terms, privacy, cookie consent and payment/cross-border arrangements have appropriate legal review.
- [ ] Pricing, claims, sample testimonials and support availability are accurate.
- [ ] End-to-end pilot results and known limitations are documented and signed off.

## 9. Ownership and decisions

| Area | Suggested owner | Open decision |
| --- | --- | --- |
| Product and pricing | Founder / product | Target segment, pilot offer and paid plan limits |
| Tracking and integrations | Engineering | Verified company-side source of truth and SDK support |
| Commissions and payouts | Product + finance | Deadline, disputes, deposit triggers and reconciliation |
| Legal and privacy | Counsel / compliance | Terms, consent, funds flow and cross-border requirements |
| Support and growth | Operations | Company onboarding, demo follow-up and partner recruitment |

## 10. Repository references

- `src/services/tracking.service.js`: attribution and server events.
- `src/services/commission.service.js`: commission rules, ledger creation and maturity.
- `src/services/payout.service.js`: payout details and status transitions.
- `src/app/sdk/v1.js/route.js`: browser tracking SDK.
- `src/jobs/worker.js`: background worker entry point; deployment health must be verified.
- `src/models/`: data models and persistence.
- `docs/ARCHITECTURE.md`: existing architecture notes; verify claims against the current implementation before relying on them.

**Documentation warning:** Existing README and architecture documents may use broad production-readiness language or describe intended behavior. Treat code, tests and verified deployment configuration as the source of truth, and update those documents as the product is hardened.
