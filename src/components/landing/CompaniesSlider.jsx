import Link from 'next/link';
import { ArrowRight, Building2, ExternalLink } from 'lucide-react';
import { formatCommission } from '@/utils/format';
import { Badge, Button, Skeleton } from '@/components/ui';

export default function CompaniesSlider({ companies = [], loading = false }) {
  return (
    <section id="companies" className="border-b border-slate-200 bg-[#fdfdfd] py-20 lg:py-24">
      <div className="gp-section-container">
        <div data-reveal className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">Partner programs</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Discover companies open to new partners.
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Review the brand, category, and earning model before you apply to promote.
            </p>
          </div>
          <Link href="/register">
            <Button variant="secondary" size="lg">
              Explore all programs <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {loading ? (
          <div data-stagger className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-56" />
            ))}
          </div>
        ) : companies.length > 0 ? (
          <div data-stagger className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {companies.slice(0, 6).map((company) => {
              const initials = company.name
                .split(/\s+/)
                .map((word) => word[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();

              return (
                <article key={company.id} className="gp-interactive-card flex min-h-56 flex-col rounded-lg border border-slate-200 bg-[#fdfdfd] p-6 transition-colors hover:border-slate-300">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      {company.logoUrl ? (
                        <img src={company.logoUrl} alt="" className="h-11 w-11 rounded-xl border border-slate-200 object-cover" />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-xs font-semibold text-white">
                          {initials}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-semibold text-slate-950">{company.name}</h3>
                        <p className="mt-0.5 truncate text-xs text-slate-500">{company.category}</p>
                      </div>
                    </div>
                    <Badge tone="green">
                      {formatCommission(company.commissionType, company.commissionValue, company.currency)}
                    </Badge>
                  </div>

                  <p className="mt-5 line-clamp-3 text-sm leading-6 text-slate-600">
                    {company.description || 'Official creator and affiliate partner program.'}
                  </p>

                  <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
                    <a href={company.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-950">
                      Website <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <Link href="/register" className="text-xs font-semibold text-brand-600 hover:underline">
                      View program
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div data-reveal className="mt-10 flex flex-col items-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
            <Building2 className="h-6 w-6 text-slate-400" />
            <h3 className="mt-3 text-sm font-semibold text-slate-900">New public programs are being reviewed</h3>
            <p className="mt-1 max-w-md text-sm text-slate-500">Create your partner profile now and you will be ready when new programs go live.</p>
          </div>
        )}
      </div>
    </section>
  );
}
