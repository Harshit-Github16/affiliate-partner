'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ArrowRight, Building2, ExternalLink } from 'lucide-react';
import { formatCommission } from '@/utils/format';
import { Badge, Button, Skeleton } from '@/components/ui';

const SHOWCASE_COMPANIES = [
  {
    id: 'demo-tradeledger',
    name: 'TradeLedger Pro',
    category: 'FinTech & Trading',
    commissionType: 'percentage',
    commissionValue: 25,
    currency: 'INR',
    description: 'Options journaling, Greeks heatmaps, and automated broker trade-book sync for active F&O traders.',
  },
  {
    id: 'demo-finvault',
    name: 'FinVault Wealth',
    category: 'Wealth & Investing',
    commissionType: 'percentage',
    commissionValue: 20,
    currency: 'INR',
    description: 'SIP analytics, goal-based mutual fund rebalancing, and tax-harvesting reports for retail investors.',
  },
  {
    id: 'demo-codepulse',
    name: 'CodePulse Cloud',
    category: 'Developer Tools',
    commissionType: 'percentage',
    commissionValue: 30,
    currency: 'INR',
    description: 'Real-time API latency monitoring, distributed trace alerts, and error budgets for engineering teams.',
  },
  {
    id: 'demo-metricflow',
    name: 'MetricFlow BI',
    category: 'Marketing & Analytics',
    commissionType: 'percentage',
    commissionValue: 22,
    currency: 'INR',
    description: 'Multi-channel attribution dashboards, cohort retention tracking, and automated weekly funnel digests.',
  },
  {
    id: 'demo-skillforge',
    name: 'SkillForge Academy',
    category: 'EdTech & Upskilling',
    commissionType: 'fixed',
    commissionValue: 75000,
    currency: 'INR',
    description: 'Live cohort programs covering algorithmic trading, full-stack web architecture, and product analytics.',
  },
  {
    id: 'demo-zestcart',
    name: 'ZestCart OS',
    category: 'E-commerce & D2C',
    commissionType: 'percentage',
    commissionValue: 18,
    currency: 'INR',
    description: 'One-click D2C checkout optimization, COD verification, and automated WhatsApp order recovery.',
  },
  {
    id: 'demo-taxpilot',
    name: 'TaxPilot Suite',
    category: 'SaaS',
    commissionType: 'percentage',
    commissionValue: 25,
    currency: 'INR',
    description: 'Automated GST reconciliation, TDS return preparation, and multi-entity e-invoicing for growing SMBs.',
  },
  {
    id: 'demo-deskcraft',
    name: 'DeskCraft CRM',
    category: 'B2B Software',
    commissionType: 'percentage',
    commissionValue: 20,
    currency: 'INR',
    description: 'Pipeline automation, B2B proposal tracking, and SLA support ticketing built for high-velocity sales teams.',
  },
  {
    id: 'demo-caregrid',
    name: 'CareGrid Clinic',
    category: 'Healthcare',
    commissionType: 'fixed',
    commissionValue: 60000,
    currency: 'INR',
    description: 'Digital clinic scheduling, EMR billing workflows, and automated patient follow-up reminders.',
  },
  {
    id: 'demo-quantscope',
    name: 'QuantScope AI',
    category: 'FinTech & Trading',
    commissionType: 'percentage',
    commissionValue: 28,
    currency: 'INR',
    description: 'Intraday breadth screeners, OI buildup scanners, and backtested strategy templates for index traders.',
  },
  {
    id: 'demo-shipstack',
    name: 'ShipStack Deploy',
    category: 'Developer Tools',
    commissionType: 'percentage',
    commissionValue: 25,
    currency: 'INR',
    description: 'Zero-downtime container previews, managed Postgres branching, and automated edge rollbacks.',
  },
  {
    id: 'demo-learnquant',
    name: 'LearnQuant Labs',
    category: 'EdTech & Upskilling',
    commissionType: 'percentage',
    commissionValue: 30,
    currency: 'INR',
    description: 'Hands-on financial modeling workshops, Python data labs, and certification tracks for analysts.',
  },
];

function CompanyCard({ company }) {
  const initials = company.name
    .split(/\s+/)
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <article className="mx-2.5 flex h-60 w-[330px] shrink-0 flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_6px_24px_rgba(3,29,68,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#031d44]/30 sm:w-[360px]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {company.logoUrl ? (
            <img
              src={company.logoUrl}
              alt=""
              className="h-11 w-11 rounded-xl border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#031d44] text-xs font-semibold text-white">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-[#031d44]">{company.name}</h3>
            <p className="mt-0.5 truncate text-xs text-slate-500">{company.category}</p>
          </div>
        </div>
        <Badge tone="green">
          {formatCommission(company.commissionType, company.commissionValue, company.currency)}
        </Badge>
      </div>

      <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">
        {company.description || 'Official creator and affiliate partner program.'}
      </p>

      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
        {company.website ? (
          <a
            href={company.website}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#031d44]"
          >
            Website <ExternalLink className="h-3.5 w-3.5" />
          </a>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
            <Building2 className="h-3.5 w-3.5" /> Partner Program
          </span>
        )}
        <Link
          href="/register"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#031d44] hover:underline"
        >
          Apply to promote <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}

export default function CompaniesSlider({ companies = [], loading = false }) {
  const trackRef = useRef(null);
  const tweenRef = useRef(null);

  const loopItems = useMemo(() => {
    const seen = new Set(companies.map((c) => c.name?.trim().toLowerCase()));
    const extras = SHOWCASE_COMPANIES.filter(
      (demo) => !seen.has(demo.name.trim().toLowerCase())
    );
    return [...companies, ...extras].map((item, idx) => ({
      ...item,
      _loopKey: `${item.id}-${idx}`,
    }));
  }, [companies]);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || loading || !loopItems.length) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const context = gsap.context(() => {
      gsap.set(track, { xPercent: 0 });
      tweenRef.current = gsap.to(track, {
        xPercent: -50,
        duration: Math.max(26, loopItems.length * 3.6),
        ease: 'none',
        repeat: -1,
      });
    }, track);

    return () => {
      tweenRef.current = null;
      context.revert();
    };
  }, [loading, loopItems.length]);

  return (
    <section id="companies" className="gp-bg-mist w-full overflow-hidden border-b border-slate-200 py-20 lg:py-24">
      <div className="gp-section-container">
        <div data-reveal className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#04395e]">
              Public Partner Programs
            </p>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#031d44] sm:text-4xl">
              Active brands open for affiliate &amp; creator applications.
            </h2>
            <p className="mt-3 text-base leading-7 text-slate-600">
              Explore live public partner programs and featured categories. Review commission terms and apply directly from your partner account.
            </p>
          </div>
          <Link href="/register">
            <Button variant="primary" size="lg">
              Join &amp; Apply <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="gp-section-container mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-60" />
          ))}
        </div>
      ) : (
        <div
          className="mt-10 w-full overflow-hidden py-2"
          onMouseEnter={() => tweenRef.current?.pause()}
          onMouseLeave={() => tweenRef.current?.resume()}
        >
          <div ref={trackRef} className="flex w-max items-stretch will-change-transform">
            {[0, 1].map((dup) => (
              <div key={dup} aria-hidden={dup === 1} className="flex shrink-0 items-stretch">
                {loopItems.map((company) => (
                  <CompanyCard key={`${dup}-${company._loopKey}`} company={company} />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
