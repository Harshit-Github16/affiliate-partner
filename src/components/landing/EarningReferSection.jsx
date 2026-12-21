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
      className="gp-bg-mist w-full border-b border-slate-200 py-20 lg:py-24"
    >
      <div className="gp-section-container">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-6">
            <div data-reveal className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#04395e]">
                Earn Through Referrals
              </p>
              <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#031d44] sm:text-4xl">
                Transparent pricing breakdowns and compounding partner payouts.
              </h2>
              <p className="mt-3 text-base leading-7 text-slate-600">
                Both companies and affiliates see exact Plan Price, Discount, Payable Amount, and resulting Commission on every referred conversion.
              </p>
            </div>

            <div data-stagger className="grid gap-4 sm:grid-cols-2">
              {FEATURES.map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_4px_20px_rgba(3,29,68,0.03)]"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f4f7fb] text-[#031d44]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-[#031d44]">{f.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-slate-600">{f.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-7 shadow-[0_18px_50px_rgba(3,29,68,0.06)] lg:col-span-6 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#04395e]">
                Commission Simulator
              </p>
              <h3 className="mt-1 text-xl font-semibold text-[#031d44]">
                Preview net payable revenue &amp; earnings
              </h3>
            </div>

            <div className="grid gap-5 text-sm sm:grid-cols-2">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-medium text-slate-700">Paid Referrals / mo</span>
                  <span className="font-semibold text-[#031d44]">{referrals}</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={250}
                  step={5}
                  value={referrals}
                  onChange={(e) => setReferrals(Number(e.target.value))}
                  className="w-full accent-[#031d44]"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-medium text-slate-700">Plan Price</span>
                  <span className="font-semibold text-[#031d44]">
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
                  className="w-full accent-[#031d44]"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-medium text-slate-700">Promo Discount</span>
                  <span className="font-semibold text-emerald-700">{discountPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  step={5}
                  value={discountPct}
                  onChange={(e) => setDiscountPct(Number(e.target.value))}
                  className="w-full accent-[#031d44]"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-medium text-slate-700">Commission Rate</span>
                  <span className="font-semibold text-[#031d44]">{commissionRate}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={45}
                  step={5}
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(Number(e.target.value))}
                  className="w-full accent-[#031d44]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-xl bg-[#f4f7fb] p-4 text-xs">
              <div>
                <p className="text-slate-500">Per-Order Price</p>
                <p className="mt-1 text-base font-semibold text-[#031d44]">
                  ₹{planPrice.toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Promo Discount</p>
                <p className="mt-1 text-base font-semibold text-emerald-700">
                  -₹{discountPerOrder.toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Net Payable</p>
                <p className="mt-1 text-base font-semibold text-[#031d44]">
                  ₹{payablePerOrder.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#031d44] p-5 text-white">
              <div>
                <p className="text-xs text-slate-300">Estimated Monthly Partner Commission</p>
                <p className="mt-1 text-3xl font-bold tracking-tight">
                  ₹{monthlyCommission.toLocaleString('en-IN')}
                </p>
              </div>
              <Link href="/register">
                <Button variant="secondary" className="border-white bg-white text-[#031d44] hover:bg-slate-100">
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
