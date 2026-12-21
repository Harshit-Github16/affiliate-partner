'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Code2,
  Compass,
  Link2,
  Sparkles,
  Tag,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { Button } from '@/components/ui';

const TRACKS = {
  affiliate: {
    label: 'Affiliate Partner',
    icon: Users,
    summary: 'Independent partner accounts activate immediately with multi-brand tracking.',
    badge: 'Instant Partner Activation',
    cta: { href: '/register', text: 'Register as Affiliate' },
    steps: [
      {
        num: '01',
        icon: UserPlus,
        title: 'Create Your Free Account',
        desc: 'Sign up independently in seconds and get immediate access to your partner workspace.',
        outcome: 'Instant dashboard access',
      },
      {
        num: '02',
        icon: Compass,
        title: 'Explore & Apply to Brands',
        desc: 'Browse public companies, review commission terms, and submit your promotional pitch.',
        outcome: 'Transparent rate previews',
      },
      {
        num: '03',
        icon: Link2,
        title: 'Get Links & Promo Codes',
        desc: 'Once approved, receive company-specific referral URLs and custom tracking codes.',
        outcome: 'Isolated per-brand codes',
      },
      {
        num: '04',
        icon: Wallet,
        title: 'Track Conversions & Withdraw',
        desc: 'Monitor referred customers, commissions, and request payouts directly to your bank or UPI.',
        outcome: 'Encrypted Bank & UPI payouts',
      },
    ],
  },
  influencer: {
    label: 'Influencer / Creator',
    icon: Sparkles,
    summary: 'Monetize YouTube, Instagram, X, or newsletters with branded creator promo codes.',
    badge: 'Creator-Friendly Attribution',
    cta: { href: '/register', text: 'Join as Influencer' },
    steps: [
      {
        num: '01',
        icon: Sparkles,
        title: 'Build Your Creator Profile',
        desc: 'Add your YouTube, Instagram, X, or LinkedIn channels and select your primary category.',
        outcome: 'Verified channel showcase',
      },
      {
        num: '02',
        icon: CheckCircle2,
        title: 'Accept Invites or Apply',
        desc: 'Receive direct company invitations or apply to high-converting partner programs.',
        outcome: 'Direct brand invites',
      },
      {
        num: '03',
        icon: Tag,
        title: 'Share Branded Promo Codes',
        desc: 'Promote memorable codes like RAHUL20 across videos, reels, and newsletters.',
        outcome: 'Manual & link tracking',
      },
      {
        num: '04',
        icon: Wallet,
        title: 'Earn Recurring Commissions',
        desc: 'Get credited for initial orders and renewals with full integer ledger visibility.',
        outcome: 'Full & partial withdrawals',
      },
    ],
  },
  company: {
    label: 'Company / Brand',
    icon: Building2,
    summary: 'Launch an isolated multi-tenant partner program with SDK + S2S verification.',
    badge: 'Isolated Company Workspace',
    cta: { href: '#for-companies', text: 'Request Company Onboarding' },
    steps: [
      {
        num: '01',
        icon: Building2,
        title: 'Super Admin Provisioning',
        desc: 'Submit your brand details. Our Super Admin provisions your workspace and admin account.',
        outcome: 'Dedicated tenant keys',
      },
      {
        num: '02',
        icon: Code2,
        title: 'Install JS SDK & S2S Keys',
        desc: 'Embed the consent-aware script and verify payments via HMAC-SHA256 conversion webhooks.',
        outcome: 'Replay-safe attribution',
      },
      {
        num: '03',
        icon: Users,
        title: 'Recruit or Invite Partners',
        desc: 'Approve inbound affiliate applications or directly add influencers — live right away.',
        outcome: 'Per-partner rules & codes',
      },
      {
        num: '04',
        icon: Wallet,
        title: 'Track ROI & Settle Payouts',
        desc: 'Monitor plan price, discount, net payable conversions, refund reversals, and payouts.',
        outcome: 'Immutable ledger control',
      },
    ],
  },
};

export default function StepsToEnrollSection() {
  const [activeTab, setActiveTab] = useState('affiliate');
  const current = TRACKS[activeTab];

  return (
    <section id="steps" className="gp-bg-mist w-full border-b border-[#3a4241]/80 py-20 lg:py-24">
      <div className="gp-section-container space-y-10">
        <div data-reveal className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">
              Steps To Enrol
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
              Get started in four straightforward steps
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-white/65 sm:text-base">
              Choose your role below to inspect the exact onboarding flow from signup to payout settlement.
            </p>
          </div>

          <div className="inline-flex flex-wrap gap-1 rounded-xl border border-[#3a4241] bg-[#142423] p-1 shadow-[0_10px_28px_rgba(0,0,0,0.2)]">
            {Object.entries(TRACKS).map(([key, item]) => {
              const Icon = item.icon;
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-150 ${
                    active
                      ? 'bg-white text-[#142423] shadow-sm'
                      : 'text-white/70 hover:bg-[#3a4241] hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          data-reveal
          className="overflow-hidden rounded-2xl border border-[#3a4241] bg-[#142423] shadow-[0_24px_64px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.05)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3a4241] bg-[#273332]/65 px-6 py-3.5">
            <div className="flex items-center gap-2.5 text-xs font-medium text-white/85">
              <span className="h-2 w-2 rounded-full bg-white" />
              <span>{current.label} Workflow</span>
            </div>
            <span className="rounded-full border border-[#3a4241] bg-[#142423] px-3 py-1 font-mono text-[11px] text-white/75">
              {current.badge}
            </span>
          </div>

          <div className="grid divide-y divide-[#3a4241] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            {current.steps.map((step, idx) => {
              const StepIcon = step.icon;
              return (
                <div
                  key={step.num}
                  className="group relative flex flex-col justify-between p-6 transition-colors duration-200 hover:bg-[#273332]/45 lg:p-7"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#3a4241] bg-[#273332] text-white transition-colors group-hover:border-white/25 group-hover:bg-[#3a4241]">
                        <StepIcon className="h-4 w-4" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xl font-semibold tracking-tight text-white/25 transition-colors group-hover:text-white/55">
                          {step.num}
                        </span>
                        {idx < current.steps.length - 1 && (
                          <ArrowRight className="hidden h-3.5 w-3.5 text-white/25 lg:inline-block" />
                        )}
                      </div>
                    </div>

                    <h3 className="mt-5 text-base font-semibold tracking-tight text-white">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/65">{step.desc}</p>
                  </div>

                  <div className="mt-6 flex items-center gap-2 border-t border-[#3a4241]/70 pt-4 text-xs font-medium text-white/75">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white/50" />
                    <span>{step.outcome}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#3a4241] bg-[#273332]/55 px-6 py-4">
            <p className="text-xs leading-relaxed text-white/70 sm:text-sm">
              {current.summary}
            </p>
            {current.cta.href.startsWith('#') ? (
              <a href={current.cta.href}>
                <Button variant="contrast" size="md">
                  {current.cta.text} <ArrowRight className="h-4 w-4" />
                </Button>
              </a>
            ) : (
              <Link href={current.cta.href}>
                <Button variant="contrast" size="md">
                  {current.cta.text} <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
