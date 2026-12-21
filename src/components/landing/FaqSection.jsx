'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'How can an affiliate or influencer join GrowPartner?',
    a: 'Click "Join as Partner" to register independently with your email and channel details. Your account activates right away so you can explore brands, apply to promote them, or accept direct company invitations.',
  },
  {
    q: 'Can one affiliate promote multiple companies with different promo codes?',
    a: 'Yes. You keep one GrowPartner account while each company partnership maintains its own isolated commission rules, referral link, and unique promo code (e.g., RAHUL20 for Brand A and RAHULSTOCK for Brand B).',
  },
  {
    q: 'How do companies register and integrate tracking?',
    a: 'Companies are onboarded through the GrowPartner Super Admin to ensure vetted brand quality. Once provisioned, your Company Admin receives a Publishable Project Key for the JS SDK and Secret API Keys for HMAC-signed S2S conversion webhooks.',
  },
  {
    q: 'How are refunds and partial refunds handled?',
    a: 'When a company sends a refund or partial refund event to the S2S conversion endpoint, GrowPartner automatically posts an immutable reversal ledger entry proportional to the refunded amount.',
  },
  {
    q: 'When and how do affiliates receive payouts?',
    a: 'Once your available commission balance reaches a company’s minimum payout threshold, you can request a payout from your Earnings dashboard. Funds are settled via Bank Transfer or UPI after company review.',
  },
  {
    q: 'How does GrowPartner prevent self-referrals and duplicate conversions?',
    a: 'Our tracking engine validates customer identity against affiliate accounts, locks customer attribution on first signup, verifies HMAC-SHA256 signatures with a 5-minute replay window, and enforces strict eventId idempotency.',
  },
];

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section
      id="faq"
      className="gp-bg-mist w-full border-b border-[#3a4241]/80 py-20 lg:py-24"
    >
      <div className="gp-section-container">
        <div data-reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">FAQ</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
            Frequently asked questions
          </h2>
          <p className="mt-3 text-base text-white/68">
            Everything affiliates, influencers, and companies need to know before getting started.
          </p>
        </div>

        <div data-stagger className="mt-12 grid gap-4 lg:grid-cols-2">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
                  isOpen
                    ? 'border-white/30 bg-[#142423] shadow-[0_14px_38px_rgba(0,0,0,0.24)]'
                    : 'border-[#3a4241] bg-[#142423]/75 hover:border-white/20 hover:bg-[#142423]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-base font-semibold text-white"
                >
                  <span>{item.q}</span>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#3a4241] bg-[#273332] text-white/80">
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>
                {isOpen && (
                  <div className="border-t border-[#3a4241] px-6 py-4 text-sm leading-relaxed text-white/70">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
