'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Card } from '@/components/ui';

const FAQS = [
  {
    q: 'How can an affiliate or influencer join GrowPartner?',
    a: 'Click "Join as Partner" to register independently with your email and channel details. Your account activates right away so you can explore brands, apply to promote them, or accept direct company invitations.', },
  {
    q: 'Can one affiliate promote multiple companies with different promo codes?',
    a: 'Yes. You keep one GrowPartner account while each company partnership maintains its own isolated commission rules, referral link, and unique promo code (e.g., RAHUL20 for Brand A and RAHULSTOCK for Brand B).', },
  {
    q: 'How do companies register and integrate tracking?',
    a: 'Companies are onboarded through the GrowPartner Super Admin to ensure vetted brand quality. Once provisioned, your Company Admin receives a Publishable Project Key for the JS SDK and Secret API Keys for HMAC-signed S2S conversion webhooks.', },
  {
    q: 'How are refunds and partial refunds handled?',
    a: 'When a company sends a refund or partial refund event to the S2S conversion endpoint, GrowPartner automatically posts an immutable reversal ledger entry proportional to the refunded amount.', },
  {
    q: 'When and how do affiliates receive payouts?',
    a: 'Once your available commission balance reaches a company’s minimum payout threshold, you can request a payout from your Earnings dashboard. Funds are settled via Bank Transfer or UPI after company review.', },
  {
    q: 'How does GrowPartner prevent self-referrals and duplicate conversions?',
    a: 'Our tracking engine validates customer identity against affiliate accounts, locks customer attribution on first signup, verifies HMAC-SHA256 signatures with a 5-minute replay window, and enforces strict eventId idempotency.', },
];

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section
      id="faq"
      className="gp-bg-white-grid w-full border-b border-slate-200 py-20 lg:py-24"
    >
      <div className="gp-section-container">
        <div data-reveal className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">FAQ</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Frequently asked questions
          </h2>
          <p className="mt-2 text-base text-slate-600">
            Everything affiliates, influencers, and companies need to know before getting started.
          </p>
        </div>

        <div data-stagger className="mt-10 grid gap-4 lg:grid-cols-2">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <Card
                key={item.q}
                className={`overflow-hidden transition-colors ${
                  isOpen ? 'border-brand-500/30 shadow-sm' : 'hover:border-slate-300' }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-slate-900"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-brand-600 transition-transform ${
                      isOpen ? 'rotate-180' : '' }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">
                    {item.a}
                  </div>
                )}
              </Card>
            ); })}
        </div>
      </div>
    </section>
  );
}
