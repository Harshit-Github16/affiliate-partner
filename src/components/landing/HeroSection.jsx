'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, Play } from 'lucide-react';
import { Button } from '@/components/ui';

const PROOF = ['Verified attribution', 'Flexible commissions', 'Transparent payouts'];

export default function HeroSection() {
  return (
    <section className="gp-hero-background relative flex min-h-[720px] items-center overflow-hidden py-24 text-[#031d44] lg:min-h-[780px]">
      <span data-float className="gp-glow-orb -left-20 top-28 h-56 w-56" />
      <span data-float className="gp-glow-orb -right-16 bottom-24 h-72 w-72 bg-brand-400/10" />
      <span className="absolute left-1/2 top-28 h-px w-[70%] -translate-x-1/2 bg-gradient-to-r from-transparent via-white/15 to-transparent" />

      <div className="relative gp-section-container">
        <div data-hero-copy className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-brand-50 px-4 py-2 text-xs font-medium text-slate-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl">
            <span className="h-2 w-2 rounded-full bg-brand-400 shadow-[0_0_14px_rgba(52,211,153,0.9)]" />
            The partnership operating system for modern growth teams
          </div>

          <h1 className="mt-7 text-5xl font-semibold leading-[1.02] tracking-[-0.045em] text-[#031d44] sm:text-6xl lg:text-7xl">
            Turn trusted audiences into measurable growth.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
            GrowPartner connects ambitious brands with creators, influencers, and affiliate partners—then tracks every referral, conversion, commission, and payout.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/register">
              <Button size="lg" className="min-w-48 px-7 py-3.5 text-sm">
                Start earning <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <a href="#for-companies">
              <Button
                variant="secondary"
                size="lg"
                className="min-w-48 border-slate-200 bg-brand-50 px-7 py-3.5 text-sm text-[#031d44] shadow-none backdrop-blur-xl hover:border-slate-200 hover:bg-brand-50"
              >
                <Play className="h-3.5 w-3.5 fill-current" /> Launch a program
              </Button>
            </a>
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-xs text-slate-600">
            {PROOF.map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-brand-400" /> {item}
              </span>
            ))}
          </div>
        </div>

        <div data-hero-panel className="mx-auto mt-14 grid max-w-4xl grid-cols-2 overflow-hidden rounded-lg border border-slate-200 bg-brand-50 shadow-[0_24px_80px_rgba(0,0,0,0.24)] backdrop-blur-xl sm:grid-cols-4">
          {[
            ['3 roles', 'Brands, creators, affiliates'],
            ['2 models', 'Fixed and percentage'],
            ['1 ledger', 'Every earning auditable'],
            ['24/7', 'Performance visibility'],
          ].map(([value, label], index) => (
            <div key={value} className={`px-5 py-5 text-left ${index > 0 ? 'border-l border-slate-200' : ''} ${index > 1 ? 'border-t border-slate-200 sm:border-t-0' : ''}`}>
              <p className="text-lg font-semibold text-[#031d44]">{value}</p>
              <p className="mt-1 text-[11px] leading-4 text-slate-600">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
