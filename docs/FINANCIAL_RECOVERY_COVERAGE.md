# Financial recovery coverage ledger

This is an implementation ledger, not a parity or production-readiness claim. No live systems were modified or audited.

| Area | Status and evidence | Remaining work |
| --- | --- | --- |
| Transactions | `src/lib/mongodb.js` rejects standalone MongoDB instead of running `withTransaction` without a session; `src/services/tracking.service.js` requires transaction capability before processing a conversion. The existing integration suite ran on an isolated local replica set. | Conversion creation, customer revenue counters and ledger writes now share a transaction; the injected ledger failure test verifies rollback. Customer signup/attribution promotion happens before that transaction, so the entire ingestion flow is not atomic. Add further crash and concurrency tests. Standalone deployments will now reject transaction-dependent operations, including any nonfinancial callers of `withTransaction`. |
| Refund identity | `src/services/tracking.service.js` resolves original conversions within the company; `tests/growpartner.test.js` checks ambiguous, unknown and cross-company references. | Provider-origin proof remains unverified. Legacy refund references need review. |
| Partial or multiple refunds | `src/services/commission.service.js` blocks partial refunds, multiple refund events and refunds on paid, payout-linked or residual credits, rather than posting an incorrect debit. `tests/growpartner.test.js` checks failed partial event, unchanged ledger and retry rejection. | Implement exact-order cumulative arithmetic, rounding policy, transactional concurrent processing and paid-commission recovery. A full refund is not a substitute for partial refund support. |
| Event idempotency and recovery | `src/services/tracking.service.js` checks the event body and records `processing`, `processed`, or `failed`; non-processed retries fail closed. Test covers retry of a failed event. | There is no safe automated replay yet. A crash can leave customer or conversion data partially written; never simply mark an event processed or resend it to bypass reconciliation. Need an atomic event pipeline, operator tooling, concurrent retry and crash-injection tests. Legacy records remain unknown. |
| Settlement | `src/models/PayoutRequest.js`, `src/models/PayoutTransaction.js` and `src/services/payout.service.js` distinguish manual records from unconfirmed and legacy evidence; `src/components/modals/PayoutActionModal.jsx` identifies manual action. | No provider-confirmed payment flow was established. Some existing views may still display a generic Paid label. An authenticated company event is not proof of gateway settlement. Complete status display and independent provider verification. |
| Workers | `src/jobs/queues.js` logs enqueue/connection failures and `src/jobs/worker.js` logs commission job failures. | No alerting, durable dead-letter workflow, queue dashboard or safe replay is implemented; queue/worker outage and recovery tests remain. |
| Existing data | `scripts/audit-financial-integrity.mjs` reads aggregate counts only, without auto-index or auto-create, and does not perform migration or replay. Tested against an empty isolated local database. | Use a read-only database account and an isolated restored snapshot. Review legacy records against authoritative order and payout evidence. Never infer provider confirmation from legacy Paid status. No migration has been performed. |

## Nifty verification evidence and limits

The available Nifty frontend code at `../niftytrader frontend/nt-website/src/pages/api/growpartner/conversions.js` calls Nifty backend response endpoints for paid methods and checks returned result/status. The backend implementation and its verification of gateway signatures, amounts, order ownership, refunds and settlement are unavailable; these responses therefore cannot be independently classified as provider proof. Its zero-price and refund branches require additional review; the refund path uses request fields and does not send the explicit original event ID required by GrowPartner. Obtain Nifty backend source and payment-provider webhook/API documentation, and establish authoritative order IDs, amount/currency, refund semantics and signed webhook verification before enabling provider-confirmed settlement. No provider calls were made.

## Audit on a snapshot

1. Restore a snapshot into an isolated MongoDB instance and create a database account restricted to reads on that snapshot.
2. Supply the snapshot URI through the process environment, then run `node scripts/audit-financial-integrity.mjs`. Do not print or share the URI. The script reports only aggregate counts; it does not change records.
3. Independently reconcile unknown/failed records with order, ledger, payout and provider evidence. Define approved migration and rollback procedures before making any updates. Never run a migration against live data as part of this audit.

P1/P2 work is still pending in `PartnerStack-gap-review.md` and `docs/PENDING_FEATURES.md`; do not interpret this ledger as completion of those items.

## Visible workflow coverage (current implementation)

- Partner applications: `src/app/(affiliate)/affiliate/applications/page.jsx` links approved applications to referral links; the company review form requires an explicit commission value instead of preselecting a percentage. These screens use the existing application/review API and do not establish full onboarding parity.
- Partner transactions: `src/app/(affiliate)/affiliate/conversions/page.jsx` now uses the existing authenticated affiliate conversions API rather than redirecting to customers. The company conversion page also shows processing status. Both explicitly describe payment status as company-reported. `tests/growpartner.test.js` checks affiliate role access, company tenant isolation and visibility of failed processing.
- Payout history: affiliate and super-admin payout tables use `PayoutStatus` to distinguish manually recorded paid, unverified legacy paid, and provider-confirmed evidence. No path was added that verifies provider settlement. Integration tests check that a manual payout action produces manual evidence.

The visible pages have not been independently browser-tested against a running application in this environment. The audit and recovery limitations above remain unchanged.

## Current decisions and outstanding work

Direct company payment remains the default; a manual payout record is not provider confirmation. Refunds on paid or payout-linked commissions remain subject to manual review. Partial and repeated refunds are still blocked pending a tested cumulative-reversal implementation. The SDK now requires explicit consent and exposes setConsent(true/false); existing integrations must update their consent handoff. No historical data has been changed.


## Fixed and tax-exclusive percentage commissions

Fixed rewards are calculated independently of payable amount. A company-reported zero-value purchase creates a pending ledger entry with no maturity date and requires order verification. A company admin can attest to checking the order and manually approve it with an auditable reference; this does not establish independent gateway proof or mark a payout paid. Positive percentage rewards require explicit invoice tax in `taxAmountMinor` and calculate against payable less that tax; zero is valid only when the invoice has no tax. Invalid or missing tax is rejected before creating the conversion, allowing a corrected retry with the same event ID. Earlier attribution/customer processing is not fully atomic. Existing events and ledgers are not backfilled. Integrators must update their server payloads and supply authoritative invoice tax; a signed event does not prove payment. Tests in `tests/commission-calculation.test.js` and `tests/growpartner.test.js` exercise calculation, tax validation, retry, duplicate events and locked zero-value rewards.

Company admins can review pending purchase and renewal credits in Commission Management. `POST /api/companies/commissions/[id]/approve` requires an authenticated company admin, a review reference and a processed order, and records the decision transactionally in the ledger and audit log. Linked refund or cancellation records block approval for reconciliation. Tests exercise wrong-role and cross-company denial, validation and concurrent duplicate approvals. This manual attestation is not provider verification.
