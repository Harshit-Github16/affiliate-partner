# PartnerStack vs GrowPartner — documentation and code gap review

**Review date:** 22 December 2026  
**Scope:** The 31 PartnerStack documentation URLs supplied in the conversation and the current GrowPartner working tree.  
**Requested output:** `~/Documents/Skydive/PartnerStack-gap-review.md`. This location was unavailable in this environment; this review is saved in the project root instead.  
**Change scope:** Review document only; application code and existing user changes were not modified for this review.

## 1. Method and limitations

- Opened the accessible text of every supplied documentation URL, in the order listed in section 10. Pages can be updated, and product availability may depend on PartnerStack plan, configuration, version and region. This review describes what those documents say, not a contractual feature guarantee or a comprehensive evaluation of PartnerStack.
- The [object-model page](https://docs.partnerstack.com/docs/object-model) presents its substantive model as a visual diagram and an embedded guided walkthrough. The diagram groups in section 3 are from **Skydive's visual inspection**, not a diagram independently inspected in this review. The guided walkthrough video was **not reviewed**. Other embedded videos and screenshots were not treated as independently verified evidence either.
- Inspected the relevant tracked local code, routes, models and tests cited below; searches for connectors, lead/deal workflows and related features are limited to this repository. Absence from the inspected tree is not proof that an external service, deployed branch or uninspected system lacks the feature.
- **NiftyTrader's repository, production deployment, live database, payment gateway, email delivery and worker execution were not reviewed or tested in this exercise.** Do not treat a code path as proof of deployed or end-to-end behavior.
- Code line references point to the working tree at review time and may move with future edits. Local source links are repository-relative. The evidence describes visible implementation and potential risks, not verified exploitation, provider certification or legal compliance.
- No tests were run for this documentation-only review. Existing tests are cited as source evidence, not as a fresh pass result.

### Status vocabulary

| Status | Meaning |
| --- | --- |
| **Implemented** | A relevant code path exists for the stated narrow capability; this alone does not prove production operation. |
| **Partial** | Some building blocks exist but the compared end-to-end workflow or controls are incomplete. |
| **Missing** | No corresponding implementation was found in the inspected project tree. This is a scoped search finding, not a claim about external systems. |
| **Unverified** | The source/deployment/diagram/video was unavailable, behavior depends on external configuration, or no direct evidence was obtained. |

## 2. Executive assessment

GrowPartner has meaningful affiliate foundations: company/partner models, referral codes, browser capture, customer attribution, signed S2S events, commission records and manual payout management. The most significant gaps for a reliable pilot are **verified identity and payment provenance, safe refund reconciliation, durable delivery/testing, and actual settlement operations**. PartnerStack's documentation also describes broader programs such as leads and reseller deals, provider-specific billing webhooks, Workato integrations, importer and fraud review—these should be prioritised based on target customers rather than assumed necessary for the first launch.

Neither platform can infer every completed payment from a browser snippet alone. PartnerStack's documented JS setup captures referral/signup context, while payment events arrive through a separate provider or transaction integration ([link tracking](https://docs.partnerstack.com/docs/partnerstackjs); [payment webhooks](https://docs.partnerstack.com/docs/introduction-payments)). GrowPartner similarly needs a trustworthy purchase source; a public project key and a browser-supplied price are not payment verification.

## 3. Object model and product scope

**PartnerStack source:** [Object model](https://docs.partnerstack.com/docs/object-model); [implementation planning](https://docs.partnerstack.com/docs/plan-your-implementation); [leads and deals](https://docs.partnerstack.com/docs/introduction).

**Skydive's visual inspection:** The diagram groups **Company, Teammate, Permission Set**; **Partner Team, Partner Contact and Role, User, Application Submission**; **Partnership, Link, Customers, Transaction, Lead, Deal**; **Groups, Tags, templates**; and **Rewards, Invoice, Payout**. This grouping is recorded as reported; relationship cardinalities, exact semantics and the walkthrough video are unverified.

**GrowPartner evidence:** company and settings in [Company.js](src/models/Company.js#L10); partnership and unique company/affiliate relationship in [Partnership.js](src/models/Partnership.js#L6); company-scoped code in [ReferralCode.js](src/models/ReferralCode.js#L5); visitor attribution in [ReferralAttribution.js](src/models/ReferralAttribution.js#L6); customer in [Customer.js](src/models/Customer.js#L5); conversion and unique company/event ID in [Conversion.js](src/models/Conversion.js#L6); commission ledger in [CommissionLedger.js](src/models/CommissionLedger.js#L6); payout request in [PayoutRequest.js](src/models/PayoutRequest.js#L5); company/affiliate application flow in [company.service.js](src/services/company.service.js#L274).

**Status: Partial.** Core affiliate objects exist. The inspected model/route tree does not expose dedicated lead and deal registration objects, reseller pipelines, partner teams/contact roles, or a comparable configurable teammate permission-set model. Existing roles/permissions should not be equated with PartnerStack's visual model without further analysis. Invoices, templates, grouping and tags require a separate feature-by-feature audit; not all semantics can be inferred from a diagram.

**Next:** define the smallest domain needed by target users; keep link attribution, customer identity, order, commission, payment obligation and settlement distinct. Add B2B lead/deal models only when validated by customers, with ownership, stages, duplicate rules and CRM synchronization.

## 4. Company onboarding and partner access

**PartnerStack source:** [Getting started](https://docs.partnerstack.com/docs/getting-started); [planning](https://docs.partnerstack.com/docs/plan-your-implementation); [creating a test partner](https://docs.partnerstack.com/docs/creating-test-partner).

**GrowPartner evidence:** company request status review is separate from setup in [review route](src/app/api/admin/company-registration-requests/%5Bid%5D/route.js#L10) and [setup route](src/app/api/admin/company-registration-requests/%5Bid%5D/setup/route.js#L11); company/admin and optional invitation creation in [admin.service.js](src/services/admin.service.js#L115); affiliate registration and verification fields in [auth.service.js](src/services/auth.service.js#L32); public company discovery filter in [affiliate.service.js](src/services/affiliate.service.js#L162).

**Status: Partial.** Applications, invitations and an approved-request setup path exist. Code currently marks new affiliate email as verified on creation ([auth.service.js:47](src/services/auth.service.js#L47)); the pending-verification login branch also updates verification ([auth.service.js:119](src/services/auth.service.js#L119)). That is not proof of mailbox ownership. Setup uses a claim marker and calls multi-step provisioning; recovery from partial provisioning and end-to-end email delivery remain unverified. Visibility has a discovery filter, but all possible routes were not exhaustively audited.

**Next (P0):** enforce email ownership verification; design one-time invitation/OTP/link policy and expiry; provide audited request-to-company linking and a recovery workflow; test duplicates, partial failures, role isolation and existing-company migration.

## 5. Browser SDK, attribution and S2S

**PartnerStack source:** [link tracking](https://docs.partnerstack.com/docs/partnerstackjs), [install JS](https://docs.partnerstack.com/docs/step-1-install-partnerstackjs), [signup](https://docs.partnerstack.com/docs/step-2-track-signup-events), [advanced usage](https://docs.partnerstack.com/docs/advanced-usage), [S2S introduction](https://docs.partnerstack.com/docs/server-to-server-s2s-tracking), [click ID](https://docs.partnerstack.com/docs/getting-integrated-with-s2s), [S2S token](https://docs.partnerstack.com/docs/step-2-create-token-to-authorize-s2s-requests), [S2S conversion](https://docs.partnerstack.com/docs/step-3-tracking-conversions), [reporting location](https://docs.partnerstack.com/docs/step-4-where-to-see-this-data-in-partnerstack), and [migration](https://docs.partnerstack.com/docs/migrating-customer-api-to-server-to-server).

PartnerStack describes partner/click identifiers, browser first-party tracking, a server click-ID/customer association and token-authorised S2S calls. Its documentation uses “conversion” for the visitor-to-customer step; this must not be conflated with a paid transaction. S2S availability may require assistance from PartnerStack. The JS guide says a signup hook and a separate payment-event integration are needed; snippet installation alone is not payment verification.

**GrowPartner evidence:** SDK visitor/storage/consent and cookie handling in [SDK route](src/app/sdk/v1.js/route.js#L15), capture and public API in [SDK route](src/app/sdk/v1.js/route.js#L55), and signup API at [browser signup](src/app/api/v1/tracking/signup/route.js#L21). Public-key authentication is in [tracking.service.js](src/services/tracking.service.js#L62); signed server authentication and timestamp checking in [tracking.service.js](src/services/tracking.service.js#L94); attribution expiry and model in [tracking.service.js](src/services/tracking.service.js#L322); customer association in [tracking.service.js](src/services/tracking.service.js#L406); server signup and conversion routes at [S2S signup](src/app/api/v1/s2s/signup/route.js#L8) and [S2S conversions](src/app/api/v1/s2s/conversions/route.js#L12). The SDK `hasConsent()` defaults to true unless an explicit boolean is set ([SDK route:15](src/app/sdk/v1.js/route.js#L15)); compliance depends on company integration and legal context.

**Status: Partial.** Browser code and visitor IDs, expiry, referral-code matching, public and signed-server endpoints exist. A publishable key is intentionally public and cannot authenticate a real signup or price. The browser signup route accepts client data that may create/update customer attribution; provenance is not clearly separated as verified versus unverified. The inspected SDK/API does not expose PartnerStack's documented redirect-generated `xid`/sub-ID contract; this is a product difference, not evidence that GrowPartner has no attribution ID at all. Current S2S uses signed requests rather than the PartnerStack bearer-token scheme; don't copy or weaken the existing scheme solely for parity.

**Next (P0/P1):** separate unverified click/signup context from company-server-verified identity and payments; document consent and cross-domain behavior; design stable click correlation and optional campaign/sub-ID fields; test expiry, first/last click, duplicates and conflicting promo codes. Ensure any checkout coupon is validated/applied by the company's backend rather than trusting browser prices.

## 6. Payment tracking, commissions and payouts

**PartnerStack source:** [payment-webhook overview](https://docs.partnerstack.com/docs/introduction-payments), [Stripe](https://docs.partnerstack.com/docs/stripe-payment-tracking), [Chargebee](https://docs.partnerstack.com/docs/chargebee-webhook), [Recurly](https://docs.partnerstack.com/docs/recurly-webhook), [test transactions](https://docs.partnerstack.com/docs/sending-test-transactions). These describe customer/payment matching and provider-specific event behavior. Provider payment tracking and partner payout settlement are separate concerns. Event availability, refunds and settings vary; do not assume all provider pages imply automated cross-border payout guarantees.

**GrowPartner evidence:** signed conversion endpoint in [route.js](src/app/api/v1/s2s/conversions/route.js#L12); event/amount processing and duplicate lookup in [tracking.service.js](src/services/tracking.service.js#L503); event uniqueness index in [Conversion.js](src/models/Conversion.js#L39); commission calculations and hold in [commission.service.js](src/services/commission.service.js#L98); default zero hold in [Company.js](src/models/Company.js#L39); maturity worker in [worker.js](src/jobs/worker.js#L36); payout request, international block and manual status/transaction recording in [payout.service.js](src/services/payout.service.js#L59) and [payout.service.js:207](src/services/payout.service.js#L207).

**Status: Partial.** Signed generic events, commission rules, ledger and manual payout records exist. No Stripe/Chargebee/Recurly provider-specific receiver was found in the inspected routes. A signed event shows that a configured company sender submitted it; this repository does not independently prove that Nifty verified the gateway payment. A manually recorded `mark_paid` action creates a succeeded record and updates status; it does not itself execute a bank transfer or establish provider-confirmed settlement ([payout.service.js:241](src/services/payout.service.js#L241)). International payout requests are explicitly blocked ([payout.service.js:80](src/services/payout.service.js#L80)). Mandatory 48-hour review, disputes, company due dates and overdue escalation were not found as complete workflows. Worker execution and email delivery in deployment are unverified.

**Refund risk (P0):** reversal finds candidate credits by company/affiliate/partnership and selects the latest credit ([commission.service.js:198](src/services/commission.service.js#L198), [commission.service.js:213](src/services/commission.service.js#L213)); it is not visibly keyed to a supplied original order. This is a code-based risk requiring a multi-order reproduction, not proof that every refund is wrong. The zero-amount guard means a zero-value sale earns no fixed or percentage commission ([commission.service.js:99](src/services/commission.service.js#L99)); business policy must explicitly decide this case.

**Next (P0):** require an immutable original-order reference for refund reconciliation; test full/partial/multiple refunds and concurrent retries; verify event provenance and currency/amount units; design durable 48-hour review and clear payment states. **P1:** add a provider connector selected by pilot demand, with provider-specific authenticity verification, event mapping, deduplication, retries and reconciliation. **P2:** select an authorised cross-border settlement partner only after legal, banking, KYC and operational review.

## 7. Integration suite, imports and embedded referral

**PartnerStack source:** [Workato integration suite](https://docs.partnerstack.com/docs/getting-started-with-the-integration-suite) describes configurable connectors/recipes and notes plan restrictions; [data importer](https://docs.partnerstack.com/docs/universal-importer) covers selected objects, permissions, validation, reports and audit; [referral iframe](https://docs.partnerstack.com/docs/referral-iframe) describes an embedded partner referral experience.

**GrowPartner evidence:** manual SDK/server examples in [company integrations page](src/app/(company)/company/integrations/page.jsx#L18); incoming event logs in [IntegrationLog.js](src/models/IntegrationLog.js#L5) and [company.service.js](src/services/company.service.js#L714); SDK read methods in [SDK route](src/app/sdk/v1.js/route.js#L105).

**Status: Partial/Missing.** Basic integration documentation and log records exist. A comparable low-code integration suite, general partner/customer/transaction CSV importer and embedded referral widget were not found in the inspected tree. Outgoing webhook management, delivery retries and connector lifecycle were not established by this review. Existing logs are not equivalent to an integration wizard, webhook provider, dead-letter queue or supported connector.

**Next (P1):** publish a versioned server SDK and a focused connector with documented ownership, source-of-truth mapping and test fixtures. Add a permissions-controlled CSV dry run, row-level errors and audit before allowing any financial import. Consider embedded referral widgets and CRM automation later.

## 8. Fraud, authentication, privacy and operations

**PartnerStack source:** [fraud monitoring](https://docs.partnerstack.com/docs/fraud-monitoring) describes Sift plus platform signals and review; [portal authentication](https://docs.partnerstack.com/docs/user-authentication-saml-oauth) describes email/password, Google OAuth and SAML for specified users; [GDPR/CCPA](https://docs.partnerstack.com/docs/gdpr-ccpa) documents an access/erasure support process. These claims belong to the vendor documentation; neither certification nor legal compliance was independently audited.

**GrowPartner evidence:** [AffiliateProfile.js](src/models/AffiliateProfile.js#L31) contains fraud counters/notes, [tracking.service.js](src/services/tracking.service.js#L149) validates active codes/partnerships, [rate-limit.js](src/lib/rate-limit.js#L4) calls rate limiting, and [auth.service.js](src/services/auth.service.js#L104) handles login with MFA support elsewhere in the same service. SDK consent default is at [SDK route:15](src/app/sdk/v1.js/route.js#L15). Data deletion is not the same as an audited data-subject request workflow; see [deletion.service.js](src/services/deletion.service.js#L1) for the inspected deletion service.

**Status: Partial/Missing/Unverified.** Rate limits, some self-referral checks and fraud fields exist, but a comparable fraud case-management system was not found. Email/password and TOTP MFA exist; equivalent Google OAuth and SAML SSO were not found in the inspected routes. A complete data access/export/erasure workflow, privacy notices, retention and consent compliance are unverified. Do not infer legal compliance or non-compliance solely from this code scan. Distributed rate-limit behavior under Redis failure should be tested; an in-memory fallback exists in [redis.js](src/lib/redis.js#L9).

**Next (P0):** enforce verified email, tenant-scoped authorization and safe identity/payment provenance; add a documented consent policy and legal review; audit sensitive access and data deletion. **P1:** build reviewable risk signals and human appeal; implement case ownership. **P2:** evaluate enterprise SSO and user data request workflows appropriate to target markets.

## 9. Testing and diagnostics

**PartnerStack source:** [JS testing](https://docs.partnerstack.com/docs/step-3-testing-and-debugging), [testing intro](https://docs.partnerstack.com/docs/introduction-testing), [test partner](https://docs.partnerstack.com/docs/creating-test-partner), [link flow](https://docs.partnerstack.com/docs/referral-link-flow), [lead flow](https://docs.partnerstack.com/docs/lead-submission-flow), [deal flow](https://docs.partnerstack.com/docs/deal-registration-flow), [test transactions](https://docs.partnerstack.com/docs/sending-test-transactions). The cited testing introduction explicitly discusses production keys/webhooks and test data removable afterwards; it is **not evidence that all PartnerStack testing is an isolated sandbox**.

**GrowPartner evidence:** pricing contract tests at [conversion-pricing.test.js](tests/conversion-pricing.test.js#L10), calculation tests at [commission-calculation.test.js](tests/commission-calculation.test.js#L4), and route/business test scenarios at [growpartner.test.js](tests/growpartner.test.js#L438) and [growpartner.test.js:568](tests/growpartner.test.js#L568). Company-facing integration instructions are at [integrations page](src/app/(company)/company/integrations/page.jsx#L18), with log storage as noted above.

**Status: Partial.** Repository tests exist for selected business and route cases; they were not executed in this review and do not independently prove production delivery. A company-facing guided live integration tester and isolated test-mode financial ledger were not found in the inspected implementation. Actual webhook delivery, SMTP/Redis deployment, real gateway verification and end-to-end payouts remain **Unverified**.

**Next (P0/P1):** create a deterministic end-to-end test matrix: browser attribution → verified identity → verified payment → one ledger credit → exact-order refund → company payout record; include zero price, duplicate events, 48-hour transitions, company isolation, consent and failure recovery. Add explicit isolated test mode and a company-facing status page; ensure test data cannot create payable balances.

## 10. URL-by-URL coverage ledger

All entries below were opened for accessible page text; no embedded walkthrough video was reviewed. “Mapped” links to the sections above. Diagram/image-only detail is identified explicitly.

| # | Supplied PartnerStack documentation | Text finding / coverage | GrowPartner evidence |
| --- | --- | --- | --- |
| 1 | [Getting started](https://docs.partnerstack.com/docs/getting-started) | Platform purpose, onboarding and partnerships; §3–4 | [admin.service.js:115](src/services/admin.service.js#L115), [company.service.js:274](src/services/company.service.js#L274) |
| 2 | [Plan your implementation](https://docs.partnerstack.com/docs/plan-your-implementation) | Marketing, referral and reseller motions; §3 | [Partnership.js:6](src/models/Partnership.js#L6), [CompanyProgram.js:6](src/models/CompanyProgram.js#L6) |
| 3 | [Object model](https://docs.partnerstack.com/docs/object-model) | Diagram grouping from Skydive's visual inspection; embedded walkthrough **not reviewed**; §3 | [Customer.js:5](src/models/Customer.js#L5), [Conversion.js:6](src/models/Conversion.js#L6) |
| 4 | [Integration suite](https://docs.partnerstack.com/docs/getting-started-with-the-integration-suite) | Workato, permission/plan limitations; §7 | [integrations page:18](src/app/(company)/company/integrations/page.jsx#L18) |
| 5 | [PartnerStackJS](https://docs.partnerstack.com/docs/partnerstackjs) | Browser signup vs separate payment events; §5–6 | [SDK route:55](src/app/sdk/v1.js/route.js#L55) |
| 6 | [Install PartnerStackJS](https://docs.partnerstack.com/docs/step-1-install-partnerstackjs) | Header snippet and first-party identifiers; §5 | [SDK route:41](src/app/sdk/v1.js/route.js#L41) |
| 7 | [Track signup events](https://docs.partnerstack.com/docs/step-2-track-signup-events) | Customer name/email/key and JS signup; §5 | [browser signup route:21](src/app/api/v1/tracking/signup/route.js#L21), [tracking.service.js:406](src/services/tracking.service.js#L406) |
| 8 | [Testing and debugging](https://docs.partnerstack.com/docs/step-3-testing-and-debugging) | Guided live signup feedback; §9 | [IntegrationLog.js:5](src/models/IntegrationLog.js#L5) |
| 9 | [Advanced usage](https://docs.partnerstack.com/docs/advanced-usage) | Partner key access and SDK initialization; §5 | [SDK route:105](src/app/sdk/v1.js/route.js#L105) |
| 10 | [S2S tracking](https://docs.partnerstack.com/docs/server-to-server-s2s-tracking) | Redirect-generated click ID and server handoff; §5 | [ReferralAttribution.js:6](src/models/ReferralAttribution.js#L6) |
| 11 | [Get click ID](https://docs.partnerstack.com/docs/getting-integrated-with-s2s) | `ps_xid` and customer association; §5 | [tracking.service.js:428](src/services/tracking.service.js#L428) |
| 12 | [Create S2S token](https://docs.partnerstack.com/docs/step-2-create-token-to-authorize-s2s-requests) | Bearer-token authorization; §5 | [tracking.service.js:94](src/services/tracking.service.js#L94) |
| 13 | [Track conversions](https://docs.partnerstack.com/docs/step-3-tracking-conversions) | Click ID and customer key association; §5 | [S2S signup route:8](src/app/api/v1/s2s/signup/route.js#L8) |
| 14 | [Where data appears](https://docs.partnerstack.com/docs/step-4-where-to-see-this-data-in-partnerstack) | Customer reporting and possible processing delay; §5 | [company.service.js:547](src/services/company.service.js#L547), [affiliate.service.js:339](src/services/affiliate.service.js#L339) |
| 15 | [Migrate Customer API to S2S](https://docs.partnerstack.com/docs/migrating-customer-api-to-server-to-server) | Click-ID reporting/sub-ID migration; §5 | [tracking.service.js:322](src/services/tracking.service.js#L322) |
| 16 | [Leads and deals](https://docs.partnerstack.com/docs/introduction) | Separate lead/deal motions and plan limitations; §3 | [Partnership.js:6](src/models/Partnership.js#L6); no lead/deal model found in inspected `src/models` |
| 17 | [Payment webhook introduction](https://docs.partnerstack.com/docs/introduction-payments) | Provider events and customer matching; §6 | [S2S conversions route:12](src/app/api/v1/s2s/conversions/route.js#L12) |
| 18 | [Stripe tracking](https://docs.partnerstack.com/docs/stripe-payment-tracking) | Customer, charge/invoice, refund mapping; §6 | [tracking.service.js:503](src/services/tracking.service.js#L503); no Stripe-specific route found |
| 19 | [Chargebee webhook](https://docs.partnerstack.com/docs/chargebee-webhook) | V2 payment/customer/refund events; §6 | [tracking.service.js:503](src/services/tracking.service.js#L503); no Chargebee-specific route found |
| 20 | [Recurly webhook](https://docs.partnerstack.com/docs/recurly-webhook) | Payment events and refund configuration caveat; §6 | [commission.service.js:198](src/services/commission.service.js#L198); no Recurly-specific route found |
| 21 | [Fraud monitoring](https://docs.partnerstack.com/docs/fraud-monitoring) | Sift, signals and reviewed cases; §8 | [AffiliateProfile.js:31](src/models/AffiliateProfile.js#L31), [tracking.service.js:149](src/services/tracking.service.js#L149) |
| 22 | [SAML and OAuth](https://docs.partnerstack.com/docs/user-authentication-saml-oauth) | Portal authentication options, SAML scope; §8 | [auth.service.js:104](src/services/auth.service.js#L104), [MfaSettingsCard.jsx:1](src/components/forms/MfaSettingsCard.jsx#L1) |
| 23 | [GDPR and CCPA](https://docs.partnerstack.com/docs/gdpr-ccpa) | Vendor-described access/export/erasure process; §8 | [deletion.service.js:1](src/services/deletion.service.js#L1); full rights workflow unverified |
| 24 | [Testing introduction](https://docs.partnerstack.com/docs/introduction-testing) | Scenarios; cited guide discusses production test data; §9 | [growpartner.test.js:75](tests/growpartner.test.js#L75) |
| 25 | [Create test partner](https://docs.partnerstack.com/docs/creating-test-partner) | Test account, verification and approval; §4, 9 | [auth.service.js:32](src/services/auth.service.js#L32), [company.service.js:274](src/services/company.service.js#L274) |
| 26 | [Referral link flow](https://docs.partnerstack.com/docs/referral-link-flow) | Test partner link → customer; §9 | [tracking.service.js:322](src/services/tracking.service.js#L322), [tests/growpartner.test.js:438](tests/growpartner.test.js#L438) |
| 27 | [Lead submission flow](https://docs.partnerstack.com/docs/lead-submission-flow) | Partner lead and CRM stage test; §3, 9 | [AffiliateApplication.js:1](src/models/AffiliateApplication.js#L1) is a program application, not a customer lead |
| 28 | [Deal registration flow](https://docs.partnerstack.com/docs/deal-registration-flow) | Reseller deal and pipeline test; §3, 9 | [Partnership.js:6](src/models/Partnership.js#L6); no deal model found in inspected `src/models` |
| 29 | [Send test transactions](https://docs.partnerstack.com/docs/sending-test-transactions) | Test payment/transaction and reward; §9 | [tests/growpartner.test.js:568](tests/growpartner.test.js#L568) |
| 30 | [Universal importer](https://docs.partnerstack.com/docs/universal-importer) | CSV/API imports, audit and reports; §7 | [company.service.js:495](src/services/company.service.js#L495); no general importer found |
| 31 | [Referral iframe](https://docs.partnerstack.com/docs/referral-iframe) | Embedded referral widget; §7 | [SDK route:105](src/app/sdk/v1.js/route.js#L105); no comparable widget found |

## 11. Prioritised backlog and acceptance criteria

### P0 — trustworthy pilot and financial correctness

1. **Identity and email verification:** stop marking unverified ownership as verified; create expiring one-time verification/invite flow and test the existing-company migration. Evidence: [auth.service.js:32](src/services/auth.service.js#L32), [auth.service.js:119](src/services/auth.service.js#L119).
2. **Trusted event provenance:** prevent public signup/plan data from being presented as verified; map authenticated company customer IDs; require trusted server payment verification. Evidence: [browser signup route:21](src/app/api/v1/tracking/signup/route.js#L21), [tracking.service.js:406](src/services/tracking.service.js#L406), [S2S conversion route:20](src/app/api/v1/s2s/conversions/route.js#L20).
3. **Exact-order refunds and idempotency:** explicitly reference original order, test two orders for the same partnership, partial/multiple refunds, concurrency and retries. Evidence: [commission.service.js:198](src/services/commission.service.js#L198), [Conversion.js:39](src/models/Conversion.js#L39).
4. **Operational recovery:** verify queues/worker/email, alert on failures and support replay/reconciliation; assess MongoDB deployment because transaction helper falls back when transactions are unsupported ([mongodb.js:48](src/lib/mongodb.js#L48)). A no-transaction fallback is not equivalent to atomic multi-document financial writes.
5. **Clear payment states:** distinguish locked/approved, payment pending, manually recorded and provider-confirmed paid; implement 48-hour rule and disputes only after business terms, durable scheduling and migration plan are agreed.

**P0 acceptance:** an isolated pilot demonstrates one verified signup and paid order, exactly one commission, refund against the correct order, no cross-tenant exposure, and a reconciled payout record; failures are observable and recoverable.

### P1 — lower integration effort and operational trust

6. **Developer experience:** supported JS/server SDK, minimal lifecycle hooks, stable IDs, versioned docs and examples; measure actual integration effort. Inspect Nifty's real backend before removing any of its hooks.
7. **Test mode and health:** isolated test credentials/data, guided click-to-customer-to-payment tests, event status and safe diagnostic errors.
8. **Payment connector:** prioritise one provider used by pilot customers, e.g. Razorpay if confirmed; verify provider events, map tenants/customers, deduplicate and reconcile. A connector tracks payments; it does not automatically settle partner payouts.
9. **Company obligations and disputes:** decide due date, notification schedule, evidence, escalation, partner visibility and deposit triggers; design company payment terms and legal review.
10. **Import and support:** non-financial CSV dry-run, validation and audit; working support channel and privacy process. Preserve clear labels for sample reviews and preview chat ([ChatPreview.jsx:36](src/components/landing/ChatPreview.jsx#L36)).

### P2 — target-customer-driven expansion

11. Lead/deal registration and CRM pipelines; partner teams and permissions; fraud review workflows; embeddable referral widget; SSO; international settlement through an authorised provider; multi-currency reporting. Design only after customer demand and legal/operational requirements are validated.

## 12. Decisions and practical next actions

- **Product owner:** choose first target segment; decide fixed commission for ₹0 orders and review/appeal rules.
- **Company/payment owner:** choose the payment deadline, reminder/escalation schedule, who pays the partner and how settlement is evidenced. An approval is not a bank transfer.
- **Engineering owner:** audit browser trust boundaries, exact-order refund references, idempotency and transaction deployment; provide a pilot integration/test plan.
- **Compliance owner:** verify appropriate terms, email/identity ownership, privacy/consent, retention, international bank and payout obligations.
- **Next investigation:** inspect NiftyTrader's actual integration and provider order-verification hooks in its authorised repository; validate what can be removed or consolidated. This report relies only on the supplied Nifty description and GrowPartner code, so cannot determine that 21 Nifty files were necessary or unnecessary.

Suggested sequencing: P0 security/financial fixes → one end-to-end pilot with documented evidence → developer SDK and one payment connector → overdue/dispute operations → marketplace and enterprise features. These are recommendations, not delivery dates or claims that the work is complete.
