'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Link2, RefreshCw, Tag, Wallet } from 'lucide-react';
import { Button, Card } from '@/components/ui';

const FEATURES = [
  {
    icon: Link2,
    title: 'Referral Link Attribution',
    desc: 'Share company-specific URLs (?ref=YOURCODE). Consent-aware tracking preserves attribution across pages for the configured attribution window.', },
  {
    icon: Tag,
    title: 'Unique Creator Promo Codes',
    desc: 'Ideal for YouTube, Instagram, podcasts, and newsletters where audiences enter your personal code directly at signup or checkout.', },
  {
    icon: RefreshCw,
    title: 'Purchase + Renewal Commissions',
    desc: 'Earn percentage or fixed commissions on initial purchases plus recurring renewals verified server-to-server.', },
  {
    icon: Wallet,
    title: 'Direct Bank & UPI Payouts',
    desc: 'Save payout bank/UPI/PAN details with AES-256-GCM encryption and withdraw earnings directly once eligible.', },
];

export default function EarningReferSection() {
  const [referrals, setReferrals] = useState(25);
  const [orderValue, setOrderValue] = useState(2000);
  const [rate, setRate] = useState(20);

  const monthlyCommission = Math.round((referrals * orderValue * rate) / 100);
  const yearlyCommission = monthlyCommission * 12;

  return (
    <section
      id="earn-refer"
      className="w-full border-b border-slate-200 bg-[#ffffff] py-20 lg:py-24"
    >
      <div className="gp-section-container">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-brand-700">Earn Through Refer</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Turn every referral link and promo code into compounding partner revenue
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Promote verified software and financial brands with trackable links and custom
                codes, backed by an immutable financial ledger.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              {FEATURES.map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-[#fdfdfd] p-5"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-900">{f.title}</h3>
                    <p className="text-sm leading-relaxed text-slate-600">{f.desc}</p>
                  </div>
                ); })}
            </div>
          </div>

          <Card className="p-7 shadow-sm lg:col-span-5 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <p className="text-xs font-semibold text-brand-700">Earnings Estimator</p>
              <h3 className="mt-1 text-xl font-semibold text-slate-900">
                Calculate your monthly potential
              </h3>
            </div>

            <div className="space-y-5 text-sm">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-medium text-slate-700">Monthly Paid Referrals</span>
                  <span className="font-semibold text-slate-950">{referrals} customers</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={250}
                  step={5}
                  value={referrals}
                  onChange={(e) => setReferrals(Number(e.target.value))}
                  className="w-full accent-brand-700"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-medium text-slate-700">Average Order Value</span>
                  <span className="font-semibold text-slate-950">
                    ₹{orderValue.toLocaleString('en-IN')}
                  </span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={15000}
                  step={500}
                  value={orderValue}
                  onChange={(e) => setOrderValue(Number(e.target.value))}
                  className="w-full accent-brand-700"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-medium text-slate-700">Commission Rate</span>
                  <span className="font-semibold text-slate-950">{rate}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={40}
                  step={5}
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="w-full accent-brand-700"
                />
              </div>
            </div>

            <div className="rounded-xl bg-slate-950 p-5 text-white">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-medium text-slate-200">Estimated Monthly</span>
                <span className="text-3xl font-bold">
                  ₹{monthlyCommission.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between border-t border-slate-800 pt-2 text-xs text-slate-300">
                <span>Annual Run-Rate</span>
                <span className="font-semibold text-white">
                  ₹{yearlyCommission.toLocaleString('en-IN')} / yr
                </span>
              </div>
            </div>

            <Link href="/register" className="block">
              <Button size="lg" className="w-full">
                Claim Your Referral Codes <ArrowUpRight className="h-4 w-4" />
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    </section>
  );
}
