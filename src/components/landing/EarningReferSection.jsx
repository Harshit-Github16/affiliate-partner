'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Link2, RefreshCw, Tag, Wallet } from 'lucide-react';
import { Button } from '@/components/ui';

const FEATURES = [
  {
    icon: Link2,
    title: 'Referral Link Attribution',
    desc: 'Share company-specific ?ref= links with configurable first-click or last-click attribution windows.',
  },
  {
    icon: Tag,
    title: 'Creator Promo Codes',
    desc: 'Track manual promo codes entered at signup or checkout independently of customer discount coupons.',
  },
  {
    icon: RefreshCw,
    title: 'Purchases & Renewals',
    desc: 'Support percentage or fixed commissions with plan-specific overrides and recurring renewal tracking.',
  },
  {
    icon: Wallet,
    title: 'Bank & UPI Settlement',
    desc: 'Encrypted payout details (AES-256-GCM) with full or partial withdrawal requests routed directly to companies.',
  },
];

export default function EarningReferSection() {
  const [referrals, setReferrals] = useState(25);
  const [planPrice, setPlanPrice] = useState(2500);
  const [discountPct, setDiscountPct] = useState(20);
  const [commissionRate, setCommissionRate] = useState(20);

  const discountPerOrder = Math.round((planPrice * discountPct) / 100);
  const payablePerOrder = Math.max(0, planPrice - discountPerOrder);
  const monthlyPayableRevenue = referrals * payablePerOrder;
  const monthlyCommission = Math.round((monthlyPayableRevenue * commissionRate) / 100);

  return (
    <section
      id="estimator"
      className="gp-bg-mist w-full border-b border-[#3a4241]/80 py-20 lg:py-24"
    >
      <div className="gp-section-container">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-6">
            <div data-reveal className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">
                Earn Through Referrals
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                Transparent pricing breakdowns and compounding partner payouts.
              </h2>
              <p className="mt-3 text-base leading-7 text-white/68">
                Both companies and affiliates see exact Plan Price, Discount, Payable Amount, and resulting Commission on every referred conversion.
              </p>
            </div>

            <div data-stagger className="grid gap-4 sm:grid-cols-2">
              {FEATURES.map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className="rounded-2xl border border-[#3a4241] bg-[#142423] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#3a4241] bg-[#273332] text-white">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-white">{f.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-white/65">{f.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-6 rounded-2xl border border-[#3a4241] bg-[#142423] p-7 shadow-[0_24px_70px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.05)] lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3a4241] pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/55">
                  Commission Simulator
                </p>
                <h3 className="mt-1 text-xl font-semibold text-white">
                  Preview net payable revenue &amp; earnings
                </h3>
              </div>
              <span className="rounded-full border border-[#3a4241] bg-[#273332] px-3 py-1 font-mono text-[11px] text-white/80">
                Live Calculation
              </span>
            </div>

            <div className="grid gap-5 text-sm sm:grid-cols-2">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-medium text-white/75">Paid Referrals / mo</span>
                  <span className="font-mono font-semibold text-white">{referrals}</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={250}
                  step={5}
                  value={referrals}
                  onChange={(e) => setReferrals(Number(e.target.value))}
                  className="w-full cursor-pointer accent-white"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-medium text-white/75">Plan Price</span>
                  <span className="font-mono font-semibold text-white">
                    ₹{planPrice.toLocaleString('en-IN')}
                  </span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={15000}
                  step={500}
                  value={planPrice}
                  onChange={(e) => setPlanPrice(Number(e.target.value))}
                  className="w-full cursor-pointer accent-white"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-medium text-white/75">Promo Discount</span>
                  <span className="font-mono font-semibold text-white">{discountPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  step={5}
                  value={discountPct}
                  onChange={(e) => setDiscountPct(Number(e.target.value))}
                  className="w-full cursor-pointer accent-white"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-medium text-white/75">Commission Rate</span>
                  <span className="font-mono font-semibold text-white">{commissionRate}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={45}
                  step={5}
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(Number(e.target.value))}
                  className="w-full cursor-pointer accent-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 divide-x divide-[#3a4241] overflow-hidden rounded-xl border border-[#3a4241] bg-[#273332] text-xs">
              <div className="p-4">
                <p className="text-white/55">Per-Order Price</p>
                <p className="mt-1 font-mono text-base font-semibold text-white">
                  ₹{planPrice.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="p-4">
                <p className="text-white/55">Promo Discount</p>
                <p className="mt-1 font-mono text-base font-semibold text-white/80">
                  -₹{discountPerOrder.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="p-4">
                <p className="text-white/55">Net Payable</p>
                <p className="mt-1 font-mono text-base font-semibold text-white">
                  ₹{payablePerOrder.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#3a4241] bg-[#273332] p-5 text-white">
              <div>
                <p className="text-xs text-white/60">Estimated Monthly Partner Commission</p>
                <p className="mt-1 font-mono text-3xl font-semibold tracking-tight tabular-nums text-white">
                  ₹{monthlyCommission.toLocaleString('en-IN')}
                </p>
              </div>
              <Link href="/register">
                <Button variant="contrast" size="md">
                  Create Partner Account <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
