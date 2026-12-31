'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { formatCommission } from '@/utils/format';

export default function BrandMarquee() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useQuery({ queryKey: ['public', 'showcase', page], queryFn: () => apiRequest(`/api/public/showcase?page=${page}`) });
  const companies = data?.companies || [];
  return <section id="companies" aria-labelledby="featured-brands-title" className="border-b border-[#e4eae0] bg-white py-16 text-[#16241f] sm:py-24">
    <div className="gp-section-container mx-auto max-w-[1440px]">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">Explore partnerships</p><h2 id="featured-brands-title" className="mt-3 text-3xl font-semibold leading-[1.08] tracking-[-0.04em] sm:text-4xl lg:text-5xl">Great partnerships start with the right brands.</h2><p className="mt-4 text-sm leading-7 text-[#617065] sm:text-base">Explore public company programs, learn about their terms and find a fit for your audience.</p></div>
        <Link href="/register" className="inline-flex w-fit items-center gap-2 rounded-lg border border-[#cbd8c7] bg-[#f7faf4] px-4 py-2.5 text-xs font-semibold text-[#1c3025] transition hover:border-[#88a878] hover:bg-[#eaf2e5]">Join as a partner <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
      </div>
      {isLoading ? <p className="mt-10 text-sm text-[#617065]" role="status">Loading company programs…</p> : isError ? <p className="mt-10 text-sm text-[#617065]" role="status">Company programs are temporarily unavailable. Please try again later.</p> : companies.length === 0 ? <div className="mt-10 rounded-xl border border-[#dce4d8] bg-[#fafbf8] p-7 text-sm text-[#617065]">No public company programs are available right now. <Link href="/register" className="font-semibold text-[#496a3f] underline">Create a partner account</Link> to get started.</div> : <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{companies.map((company) => <article key={company.id} className="flex h-full flex-col overflow-hidden rounded-xl border border-[#dce6d8] bg-white">
        <div className="border-b border-[#dce8d7] bg-[#edf4e8] p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3.5"><span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#dce7d6] bg-white text-sm font-bold uppercase tracking-wide text-[#52764b]">{company.name.trim().slice(0, 2)}</span><div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#718d69]">Partner program</p><h3 className="mt-1 break-words text-lg font-semibold tracking-[-0.025em] text-[#1c3025]"><Link href={`/companies/${encodeURIComponent(company.slug)}`} className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#668c4b]">{company.name}</Link></h3></div></div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#d4e3ce] bg-white/80 px-2.5 py-1.5 text-[10px] font-semibold text-[#52764b]"><span className="h-1.5 w-1.5 rounded-full bg-[#82a66f]" aria-hidden="true" /> Public</span>
          </div>
        </div>
        <div className="flex flex-1 flex-col p-6 sm:p-7">
          <p className="text-xs font-medium text-[#718275]">{company.category}</p>
          <p className="mt-3 line-clamp-3 min-h-[60px] flex-1 text-sm leading-6 text-[#647467]">{company.description || 'Explore this company’s partner program and review its available details.'}</p>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-x-5 gap-y-4 border-t border-[#e7eee4] pt-5"><div><p className="text-[10px] font-semibold uppercase tracking-[.12em] text-[#899987]">Base commission</p><p className="mt-1.5 text-2xl font-semibold tracking-[-.035em] text-[#315637]">{company.commissionType ? formatCommission(company.commissionType, company.commissionValue, company.currency) : 'Not provided'}</p></div><Link href={`/companies/${encodeURIComponent(company.slug)}`} className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-md border border-[#ceddc8] bg-[#f7faf5] px-4 text-xs font-semibold text-[#315637] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#668c4b]">View program <span className="sr-only">for {company.name}</span><ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div>
        </div>
      </article>)}</div>}
      {data?.companyPagination?.totalPages > 1 && <nav aria-label="Company pages" className="mt-8 flex items-center gap-4 text-xs font-semibold text-[#496a3f]"><button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-md border border-[#d6e1d2] bg-white px-4 py-2 disabled:opacity-40">Previous</button><span>Page {page} of {data.companyPagination.totalPages}</span><button type="button" disabled={page >= data.companyPagination.totalPages} onClick={() => setPage((value) => value + 1)} className="rounded-md border border-[#d6e1d2] bg-white px-4 py-2 disabled:opacity-40">Next</button></nav>}
      <p className="mt-6 text-xs leading-5 text-[#788579]">Program terms shown are the company’s base terms. Partner-specific terms may differ.</p>
    </div>
  </section>;
}
