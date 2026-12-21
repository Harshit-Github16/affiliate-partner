'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui';

export default function HeroSection() {
  return (
    <section className="gp-bg-hero relative flex min-h-[calc(100vh-4rem)] w-full items-center overflow-hidden border-b border-slate-200/80 py-20 lg:py-24">
      <div className="gp-section-container w-full">
        <div data-hero-copy className="mx-auto flex max-w-5xl flex-col items-center space-y-7 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-4 py-1.5 text-xs font-medium text-[#031d44] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Affiliate &amp; Influencer Partnership SaaS Platform
          </div>

          <h1 className="max-w-4xl text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-[#031d44] sm:text-6xl lg:text-[68px]">
            Recruit affiliates, verify conversions, and settle payouts cleanly.
          </h1>

          <p className="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
            GrowPartner connects brands with affiliates and creators through isolated company workspaces, consent-aware referral attribution, HMAC-verified webhooks, and an immutable integer commission ledger.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link href="/register">
              <Button size="lg" className="px-6 py-3 text-sm">
                Start as Affiliate / Creator <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <a href="#for-companies">
              <Button variant="secondary" size="lg" className="bg-white px-6 py-3 text-sm">
                Onboard Your Company
              </Button>
            </a>
            <Link href="/login">
              <Button variant="ghost" size="lg" className="px-5 py-3 text-sm text-[#031d44]">
                Sign In
              </Button>
            </Link>
          </div>

          <div className="grid w-full max-w-4xl grid-cols-2 gap-4 border-t border-slate-200/80 pt-8 sm:grid-cols-4">
            {[
              ['Argon2id + RBAC', 'Strict role isolation'],
              ['JS SDK + S2S', 'HMAC-SHA256 verified'],
              ['Integer Paise', 'Zero float rounding'],
              ['Bank & UPI', 'AES-256-GCM encrypted'],
            ].map(([title, sub]) => (
              <div
                key={title}
                className="rounded-xl border border-slate-200/80 bg-white/80 px-4 py-3 text-left shadow-[0_2px_10px_rgba(3,29,68,0.03)] backdrop-blur-sm"
              >
                <p className="text-sm font-semibold text-[#031d44]">{title}</p>
                <p className="mt-0.5 text-xs text-slate-500">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
