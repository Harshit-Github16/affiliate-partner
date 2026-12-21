'use client';

import { TrendingUp } from 'lucide-react';
import { formatCurrencyMinor } from '@/utils/format';
import { Badge, Card } from '@/components/ui';

const SHOWCASE_PARTNERS = [
  {
    id: 'demo-rahul',
    name: 'Rahul Sharma',
    affiliateType: 'influencer',
    category: 'Finance & Investing',
    bio: 'Options educator & YouTube finance creator with 250k+ subscribers.',
    conversions: 184,
    revenueMinor: 9200000, },
  {
    id: 'demo-sneha',
    name: 'Sneha Kulkarni',
    affiliateType: 'creator',
    category: 'SaaS & Productivity',
    bio: 'B2B software reviewer publishing weekly tool comparisons & newsletters.',
    conversions: 142,
    revenueMinor: 7650000, },
  {
    id: 'demo-rohan',
    name: 'Rohan Malhotra',
    affiliateType: 'affiliate',
    category: 'Trading & FinTech',
    bio: 'Performance marketer running SEO comparison hubs for Indian brokers.',
    conversions: 118,
    revenueMinor: 6100000, },
  {
    id: 'demo-priya',
    name: 'Priya Nair',
    affiliateType: 'influencer',
    category: 'Career & EdTech',
    bio: 'Instagram & LinkedIn career mentor helping engineers upskill.',
    conversions: 96,
    revenueMinor: 4800000, },
];

export default function TopPartnersSection({ partners = [] }) {
  const merged = [...partners];
  const seen = new Set(partners.map((p) => p.name.toLowerCase()));
  for (const item of SHOWCASE_PARTNERS) {
    if (merged.length >= 4) break;
    if (!seen.has(item.name.toLowerCase())) {
      merged.push(item); } }

  return (
    <section
      id="top-partners"
      className="w-full border-b border-slate-200 bg-[#ffffff] py-20 lg:py-24"
    >
      <div className="gp-section-container">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-brand-700">Partner Showcase</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Top Affiliate Partners &amp; Influencers
          </h2>
          <p className="mt-2 text-base text-slate-600">
            Creators, educators, and performance marketers driving verified conversions across
            GrowPartner brands.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {merged.slice(0, 4).map((p, idx) => {
            const initials = p.name
              .split(/\s+/)
              .map((w) => w[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();
            return (
              <Card
                key={p.id}
                className="gp-interactive-card p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-base font-semibold text-slate-900">{p.name}</p>
                        <p className="truncate text-xs text-slate-500">{p.category}</p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold shrink-0 ${
                        idx === 0
                          ? 'bg-slate-950 text-white'
                          : 'bg-slate-100 text-slate-700' }`}
                    >
                      #{idx + 1}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <Badge tone="indigo">{p.affiliateType}</Badge>
                    <span className="inline-flex items-center gap-1 font-semibold text-brand-700">
                      <TrendingUp className="h-3.5 w-3.5" /> {p.conversions} conversions
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600 line-clamp-2">
                    {p.bio || 'Verified GrowPartner creator driving qualified customer referrals.'}
                  </p>
                </div>

                {p.revenueMinor > 0 && (
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span>Attributed GMV</span>
                    <strong className="text-sm font-semibold text-slate-950">
                      {formatCurrencyMinor(p.revenueMinor)}
                    </strong>
                  </div>
                )}
              </Card>
            ); })}
        </div>
      </div>
    </section>
  );
}
