'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Building2, Sparkles, Users } from 'lucide-react';
import { Button } from '@/components/ui';

const TRACKS = {
  affiliate: {
    label: 'Affiliate Partner',
    icon: Users,
    cta: { href: '/register', text: 'Register as Affiliate' },
    steps: [
      {
        num: '01',
        title: 'Create Your Free Account',
        desc: 'Sign up independently in seconds and get immediate access to your partner workspace.',
      },
      {
        num: '02',
        title: 'Explore & Apply to Brands',
        desc: 'Browse active companies, review commission terms, and submit your promotional pitch.',
      },
      {
        num: '03',
        title: 'Get Unique Links & Promo Codes',
        desc: 'Once approved, receive company-specific referral URLs and custom tracking codes.',
      },
      {
        num: '04',
        title: 'Track Conversions & Withdraw',
        desc: 'Monitor referred customers, commissions, and request payouts directly to your bank or UPI.',
      },
    ],
  },
  influencer: {
    label: 'Influencer / Creator',
    icon: Sparkles,
    cta: { href: '/register', text: 'Join as Influencer' },
    steps: [
      {
        num: '01',
        title: 'Build Your Creator Profile',
        desc: 'Add your YouTube, Instagram, X, or LinkedIn channels and primary niche category.',
      },
      {
        num: '02',
        title: 'Accept Brand Invites or Apply',
        desc: 'Receive direct invitations from companies or apply to high-converting creator programs.',
      },
      {
        num: '03',
        title: 'Share Memorable Promo Codes',
        desc: 'Promote branded codes like RAHUL20 in videos, reels, and newsletters across multiple brands.',
      },
      {
        num: '04',
        title: 'Earn Recurring Commissions',
        desc: 'Get credited for both first-time purchases and subscription renewals with full ledger auditability.',
      },
    ],
  },
  company: {
    label: 'Company / Brand',
    icon: Building2,
    cta: { href: '#for-companies', text: 'Request Company Onboarding' },
    steps: [
      {
        num: '01',
        title: 'Super Admin Provisioning',
        desc: 'Submit your company details. Our Super Admin provisions your isolated workspace and admin account.',
      },
      {
        num: '02',
        title: 'Install JS SDK & S2S Keys',
        desc: 'Embed our lightweight tracking script and configure HMAC-SHA256 conversion webhooks.',
      },
      {
        num: '03',
        title: 'Recruit or Invite Partners',
        desc: 'Approve inbound affiliate applications or directly invite influencers with custom commission rules.',
      },
      {
        num: '04',
        title: 'Track ROI & Settle Payouts',
        desc: 'Monitor real-time conversions, refund reversals, TDS rules, and approve affiliate payouts.',
      },
    ],
  },
};

export default function StepsToEnrollSection() {
  const [activeTab, setActiveTab] = useState('affiliate');
  const current = TRACKS[activeTab];

  return (
    <section id="steps" className="gp-bg-white-grid w-full border-b border-slate-200/80 py-20 lg:py-24">
      <div className="gp-section-container">
        <div data-reveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#04395e]">Steps to enrol</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#031d44] sm:text-4xl">
              Get started in four straightforward steps
            </h2>
          </div>

          <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-slate-100/80 p-1">
            {Object.entries(TRACKS).map(([key, item]) => {
              const Icon = item.icon;
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${active
                      ? 'bg-[#031d44] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white hover:text-[#031d44]'
                    }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div data-stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {current.steps.map((step) => (
            <div
              key={step.num}
              className="relative rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_4px_18px_rgba(3,29,68,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#031d44]/30"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#031d44]/5 font-mono text-xs font-bold text-[#031d44] ring-1 ring-[#031d44]/10">
                {step.num}
              </span>
              <h3 className="mt-4 text-base font-semibold text-[#031d44]">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
            </div>
          ))}
        </div>


      </div>
    </section>
  );
}
