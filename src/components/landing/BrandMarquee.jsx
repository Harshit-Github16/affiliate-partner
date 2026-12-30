import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Clock, ShieldCheck, Wallet } from 'lucide-react';

function NiftyTraderLogo() {
  return (
    <svg viewBox="0 0 40 40" fill="none" className="h-11 w-11 shrink-0" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#1C3025" />
      <rect x="10" y="21" width="4" height="9" rx="1.5" fill="#96C55F" />
      <rect x="18" y="15" width="4" height="15" rx="1.5" fill="#DCEACB" />
      <rect x="26" y="10" width="4" height="20" rx="1.5" fill="#FFFFFF" />
      <path d="M10 15L19 10L29 7" stroke="#96C55F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StockeZeeLogo() {
  return (
    <svg viewBox="0 0 40 40" fill="none" className="h-11 w-11 shrink-0" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#36553A" />
      <path
        d="M9 24.5L15.5 18L21 22.5L31 12.5"
        stroke="#DCEACB"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25 12.5H31V18.5"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="15.5" cy="18" r="2.2" fill="#FFFFFF" />
      <circle cx="21" cy="22.5" r="2.2" fill="#96C55F" />
    </svg>
  );
}

function TaaskyzLogo() {
  return (
    <svg viewBox="0 0 40 40" fill="none" className="h-11 w-11 shrink-0" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#1C3025" />
      <rect x="9" y="10" width="9" height="9" rx="2.5" fill="#DCEACB" />
      <rect x="22" y="10" width="9" height="9" rx="2.5" fill="#496A3F" />
      <rect x="9" y="22" width="9" height="9" rx="2.5" fill="#496A3F" />
      <path
        d="M22.5 26.5L25.5 29.5L31 23"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const FEATURED_COMPANIES = [
  {
    name: 'NiftyTrader',
    category: 'Trading & Options Analytics',
    Logo: NiftyTraderLogo,
    badge: 'Percentage · Recurring',
    description:
      'Options chain screeners, open-interest heatmaps, and real-time NSE derivatives analytics built for active index and stock traders.',
    commissionValue: '20%',
    commissionNote: 'Per paid order & renewal',
    minWithdrawal: '₹500',
    payoutNote: 'UPI & Bank transfer',
    windowLabel: '30-day attribution window',
    featured: false,
  },
  {
    name: 'StockeZee',
    category: 'Equity & Market Intelligence',
    Logo: StockeZeeLogo,
    badge: 'Fixed Bounty · Verified',
    description:
      'Intraday breakout scanners, technical alerts, and research workflows helping retail traders discover market setups faster.',
    commissionValue: '₹750',
    commissionNote: 'Fixed per qualified subscription',
    minWithdrawal: '₹1,000',
    payoutNote: 'Instant ledger tracking',
    windowLabel: '45-day attribution window',
    featured: true,
  },
  {
    name: 'Taaskyz',
    category: 'B2B Productivity & SaaS',
    Logo: TaaskyzLogo,
    badge: 'High-Ticket · Annual',
    description:
      'Structured team task boards, sprint milestones, and client project workspaces built for high-velocity SaaS and agency teams.',
    commissionValue: '25%',
    commissionNote: 'On annual & team workspaces',
    minWithdrawal: '₹1,500',
    payoutNote: 'Scheduled monthly payout',
    windowLabel: '60-day attribution window',
    featured: false,
  },
];

export default function BrandMarquee() {
  return (
    <section
      aria-labelledby="featured-brands-title"
      className="border-b border-[#e4eae0] bg-white py-16 text-[#16241f] sm:py-24"
    >
      <div className="gp-section-container mx-auto max-w-[1440px]">
        <div
          data-reveal
          className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">
              The partnership landscape
            </p>
            <h2
              id="featured-brands-title"
              className="mt-3 text-3xl font-semibold leading-[1.08] tracking-[-0.04em] sm:text-4xl lg:text-5xl"
            >
              Great partnerships start with the right brands.
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#617065] sm:text-base">
              Promote leading FinTech, trading, and SaaS programs with transparent commission structures, clear withdrawal thresholds, and dedicated promo codes.
            </p>
          </div>

          <Link
            href="/register"
            className="inline-flex w-fit items-center gap-2 rounded-lg border border-[#cbd8c7] bg-[#f7faf4] px-4 py-2.5 text-xs font-semibold text-[#1c3025] transition hover:border-[#88a878] hover:bg-[#eaf2e5]"
          >
            Join as a partner <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div data-stagger className="mt-12 grid gap-5 lg:grid-cols-3">
          {FEATURED_COMPANIES.map((company) => {
            const BrandIcon = company.Logo;
            return (
              <article
                key={company.name}
                className={`group flex flex-col justify-between rounded-xl border p-6 transition-all duration-200 hover:-translate-y-1 sm:p-7 ${
                  company.featured
                    ? 'border-[#b9d0af] bg-[#eaf2e5] shadow-[0_16px_44px_rgba(28,48,37,0.08)]'
                    : 'border-[#dce4d8] bg-[#fafbf8] hover:border-[#9eb994] hover:bg-white hover:shadow-[0_16px_40px_rgba(28,48,37,0.06)]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <BrandIcon />
                      <div>
                        <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#16241f]">
                          {company.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#617065]">{company.category}</p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        company.featured
                          ? 'bg-[#1c3025] text-[#dceacb]'
                          : 'border border-[#d6e4cf] bg-[#eef5ea] text-[#496a3f]'
                      }`}
                    >
                      {company.badge}
                    </span>
                  </div>

                  <p className="mt-5 text-sm leading-6 text-[#58685c]">{company.description}</p>

                  <div
                    className={`mt-6 grid grid-cols-2 divide-x rounded-lg border ${
                      company.featured
                        ? 'divide-[#d0e1c7] border-[#cde0c4] bg-white'
                        : 'divide-[#e3ebe0] border-[#e1e9dd] bg-white'
                    }`}
                  >
                    <div className="p-4">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[#6e8070]">
                        Commission
                      </p>
                      <p className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-[#1c3025]">
                        {company.commissionValue}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#66776a]">{company.commissionNote}</p>
                    </div>
                    <div className="p-4">
                      <p className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wider text-[#6e8070]">
                        <Wallet className="h-3 w-3 text-[#668c4b]" /> Min. Withdrawal
                      </p>
                      <p className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-[#1c3025]">
                        {company.minWithdrawal}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#66776a]">{company.payoutNote}</p>
                    </div>
                  </div>
                </div>

                <div
                  className={`mt-6 flex items-center justify-between border-t pt-4 text-xs ${
                    company.featured ? 'border-[#cddfc4]' : 'border-[#e4ebe0]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 text-[#5c6e5e]">
                    <Clock className="h-3.5 w-3.5 text-[#668c4b]" />
                    {company.windowLabel}
                  </span>
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#1c3025] transition-colors hover:text-[#496a3f]"
                  >
                    Apply now{' '}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-6 flex items-center gap-2 text-xs text-[#6e7e71]">
          <ShieldCheck className="h-4 w-4 text-[#668c4b]" />
          Program commission rates and withdrawal limits are configured per company inside PartnerZee.
        </p>
      </div>
    </section>
  );
}
