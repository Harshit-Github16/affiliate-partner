'use client';

import {
  CheckCircle2,
  Code2,
  Lock,
  Percent,
  ShieldCheck,
  Zap,
} from 'lucide-react';

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: 'Zero Fake Conversions',
    desc: 'Every conversion is confirmed server-to-server using Secret API Keys, HMAC-SHA256 signatures, 5-minute replay protection, and eventId idempotency.', },
  {
    icon: Percent,
    title: 'Exact Integer Financial Ledger',
    desc: 'All money is computed in integer minor units with frozen rule snapshots, automatic partial/full refund reversals, and immutable audit entries.', },
  {
    icon: Lock,
    title: 'Strict Multi-Tenant Isolation',
    desc: 'Companies only ever see their own affiliates, customers, and payouts. Affiliates manage all their brands securely from one unified login.', },
  {
    icon: Code2,
    title: 'Consent-Aware Attribution Engine',
    desc: 'Supports first-click and last-click models, configurable attribution windows, and link vs. manual promo code priority policies.', },
  {
    icon: Zap,
    title: 'Flexible Commission Overrides',
    desc: 'Configure percentage or fixed commissions per program, subscription plan, event type (purchase/renewal), or individual influencer.', },
  {
    icon: CheckCircle2,
    title: 'Encrypted Payout Workflows',
    desc: 'Bank account, IFSC, UPI, and PAN details are encrypted with AES-256-GCM at rest with concurrency-safe locking during payout settlement.', },
];

export default function WhyUsSection() {
  return (
    <section
      id="why-us"
      className="w-full border-b border-slate-200 bg-[#ffffff] py-20 lg:py-24"
    >
      <div className="gp-section-container">
        <div data-reveal className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">Why GrowPartner</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            Built for financial accuracy, security, and scale
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Unlike fragile link trackers, GrowPartner combines developer-grade webhook security with
            transparent partner workflows.
          </p>
        </div>

        <div data-stagger className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="gp-interactive-card rounded-lg border border-slate-200 bg-[#fdfdfd] p-6">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-5 text-base font-semibold text-slate-950">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{b.desc}</p>
              </div>
            ); })}
        </div>
      </div>
    </section>
  );
}
