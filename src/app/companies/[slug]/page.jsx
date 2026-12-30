import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Clock3, ExternalLink, Wallet } from 'lucide-react';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import { getPublicCompany } from '@/services/public-company.service';
import { formatCommission, formatCurrencyMinor } from '@/utils/format';

export const dynamic = 'force-dynamic';

function safeWebsite(value) {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : null; } catch { return null; }
}

export default async function PublicCompanyPage({ params }) {
  const { slug } = await params;
  let company;
  try { company = await getPublicCompany(slug); }
  catch {
    return <main className="gp-landing gp-company-page min-h-screen"><Navbar /><div className="mx-auto max-w-3xl px-6 py-24"><h1 className="text-3xl font-semibold text-[#16241f]">Company details are temporarily unavailable</h1><p className="mt-4 text-sm leading-7 text-[#617065]">Please try again in a little while.</p><Link href="/#companies" className="mt-6 inline-flex items-center gap-2 font-semibold text-[#496a3f] underline"><ArrowLeft className="h-4 w-4" /> Back to companies</Link></div><Footer /></main>;
  }
  if (!company) notFound();
  const { program } = company;
  const website = safeWebsite(company.website);
  const commission = program ? formatCommission(program.commissionType, program.commissionValue, company.currency) : null;
  return <main className="gp-landing gp-company-page min-h-screen">
    <Navbar />
    <div className="gp-section-container mx-auto max-w-[1440px] pb-24 pt-8 sm:pt-10">
      <div className="flex justify-center"><Link href="/#companies" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#dbe6d7] bg-white px-4 text-xs font-semibold text-[#526b55] hover:text-[#1c3025]"><ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to companies</Link></div>
      <section className="mx-auto max-w-5xl pb-12 pt-12 text-center sm:pb-16 sm:pt-16">
        <p className="inline-flex items-center gap-2 rounded-full border border-[#d8e6d0] bg-[#edf4e8] px-4 py-2 text-[10px] font-semibold uppercase tracking-[.16em] text-[#587b4e]"><span className="h-1.5 w-1.5 rounded-full bg-[#86ae6b]" /> Public partner program</p>
        <p className="mt-6 text-sm font-medium text-[#718275]">{company.category}</p>
        <h1 className="mt-2 break-words text-4xl font-semibold leading-[1.04] tracking-[-.045em] text-[#16241f] sm:text-6xl">{company.name}</h1>
        <p className="mx-auto mt-5 max-w-2xl whitespace-pre-line text-sm leading-7 text-[#647467] sm:text-base">{company.description || 'Explore the partner program and contact the company for more information about its products.'}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/register" className="gp-landing-cta">Join as a partner <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link><Link href="/affiliate/explore" className="inline-flex min-h-12 items-center gap-2 rounded-md border border-[#cbd8c7] bg-white px-5 py-3 text-sm font-semibold text-[#1c3025] hover:bg-[#f2f7ee]">Explore in your account <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link></div>
        <p className="mx-auto mt-4 max-w-xl text-xs leading-5 text-[#788579]">Sign in or create an account, then find this company under Explore Companies to apply. The company reviews applications.</p>
      </section>
      <section aria-label="Program at a glance" className="mx-auto max-w-5xl overflow-hidden rounded-xl border border-[#dce6d7] bg-white">
        <div className="grid divide-y divide-[#e8eee5] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="px-6 py-6 text-center"><p className="text-[10px] font-semibold uppercase tracking-[.12em] text-[#788579]">Base commission</p><p className="mt-2 text-2xl font-semibold tracking-tight text-[#1c3025]">{commission || 'Not provided'}</p><p className="mt-1 text-xs leading-5 text-[#788579]">{program ? 'Company’s default rate' : 'No default program published'}</p></div>
          <div className="px-6 py-6 text-center"><p className="flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase tracking-[.12em] text-[#788579]"><Clock3 className="h-3.5 w-3.5 text-[#668c4b]" aria-hidden="true" /> Referral window</p><p className="mt-2 text-2xl font-semibold tracking-tight text-[#1c3025]">{company.attributionWindowDays != null ? `${company.attributionWindowDays} days` : 'Not provided'}</p><p className="mt-1 text-xs leading-5 text-[#788579]">Company setting</p></div>
          <div className="px-6 py-6 text-center"><p className="flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase tracking-[.12em] text-[#788579]"><Wallet className="h-3.5 w-3.5 text-[#668c4b]" aria-hidden="true" /> Minimum payout</p><p className="mt-2 text-2xl font-semibold tracking-tight text-[#1c3025]">{company.minPayoutMinor != null ? formatCurrencyMinor(company.minPayoutMinor, company.currency) : 'Not provided'}</p><p className="mt-1 text-xs leading-5 text-[#788579]">Company setting</p></div>
        </div>
        <div className="border-t border-[#e8eee5] bg-[#f7faf4] px-6 py-3 text-center text-xs leading-5 text-[#6a7b6d]">Base terms may differ from your individual agreement.{website && <> <a href={website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#496a3f] underline underline-offset-4">Visit company website <ExternalLink className="h-3 w-3" aria-hidden="true" /></a></>}</div>
      </section>
      <div className="mx-auto grid max-w-5xl gap-12 py-14 lg:grid-cols-[1.2fr_.8fr] lg:gap-16 lg:py-20"><div className="space-y-12"><section><p className="text-xs font-semibold uppercase tracking-[.14em] text-[#668c4b]">The opportunity</p><h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#16241f]">About the program</h2>{program ? <><h3 className="mt-6 text-base font-semibold text-[#263b2d]">{program.name}</h3><p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#617065]">{program.description || 'The company has not added a public program description.'}</p></> : <p className="mt-5 text-sm leading-7 text-[#617065]">Program details have not been published by this company yet.</p>}<div className="mt-6 space-y-3 text-sm leading-6 text-[#526858]">{['Apply from your partner account', 'Once approved and configured, share your assigned link or code', 'Review attributed activity and commission records'].map((item) => <p key={item} className="flex items-start gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-[#668c4b]" aria-hidden="true" /> {item}</p>)}</div></section>
          <section className="border-t border-[#dce6d7] pt-10"><p className="text-xs font-semibold uppercase tracking-[.14em] text-[#668c4b]">Explore the product</p><h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#16241f]">Benefits &amp; plans</h2>{company.benefits.length > 0 && <ul className="mt-6 grid gap-3 sm:grid-cols-2">{company.benefits.map((item, index) => <li key={`${item}-${index}`} className="flex items-start gap-2 text-sm leading-6 text-[#526858]"><Check className="mt-1 h-4 w-4 shrink-0 text-[#668c4b]" aria-hidden="true" />{item}</li>)}</ul>}{company.plans.length > 0 ? <div className="mt-6 grid gap-3 sm:grid-cols-2">{company.plans.map((plan, index) => <article key={`${plan.name}-${index}`} className="rounded-lg border border-[#dce6d7] bg-white p-5"><h3 className="font-semibold text-[#1c3025]">{plan.name}</h3>{plan.price && <p className="mt-2 text-lg font-semibold text-[#496a3f]">{plan.price}</p>}{plan.details && <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#617065]">{plan.details}</p>}</article>)}</div> : <p className="mt-5 text-sm leading-7 text-[#617065]">The company has not added product plans or prices here yet. Check its website for current details.</p>}{website && <a href={website} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#496a3f] underline underline-offset-4">View company website <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></a>}</section></div>
        <section className="h-fit rounded-xl border border-[#dce4d8] bg-white p-7 sm:p-9"><p className="text-xs font-semibold uppercase tracking-[.14em] text-[#668c4b]">Program terms</p><h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#16241f]">Before you apply</h2><dl className="mt-6 divide-y divide-[#edf1ea] text-sm">{[['Base commission', commission || 'Not provided'], ['Eligible events', program?.eligibleEvents?.length ? program.eligibleEvents.join(', ') : 'Not provided'], ['Renewal commissions', company.allowRenewalCommissions == null ? 'Not provided' : company.allowRenewalCommissions ? 'Enabled in company settings' : 'Disabled in company settings'], ['Commission hold', company.commissionHoldDays == null ? 'Not provided' : `${company.commissionHoldDays} days configured`], ['Minimum payout', company.minPayoutMinor == null ? 'Not provided' : formatCurrencyMinor(company.minPayoutMinor, company.currency)]].map(([label, value]) => <div key={label} className="flex justify-between gap-4 py-4"><dt className="text-[#788579]">{label}</dt><dd className="text-right font-medium text-[#263b2d]">{value}</dd></div>)}</dl><p className="mt-5 text-xs leading-5 text-[#788579]">Base terms depend on your partnership agreement. Commission approval and payment are separate steps; payment records do not independently confirm settlement.</p><Link href="/docs#transactions" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#496a3f] underline underline-offset-4">How commissions work <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link></section>
      </div>
    </div><Footer />
  </main>;
}
