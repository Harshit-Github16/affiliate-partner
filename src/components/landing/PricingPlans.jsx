'use client';

import { useState } from 'react';
import { ArrowUpRight, Check, Layers3, Sparkles, TrendingUp, UsersRound } from 'lucide-react';

const plans = [
  { name: 'Starter', price: '₹1,999', yearlyPrice: '₹23,988', detail: 'Up to 25 active partners', description: 'For your first steps into partnerships.', icon: UsersRound },
  { name: 'Growth', price: '₹4,999', yearlyPrice: '₹59,988', detail: 'Up to 100 active partners', description: 'For programs ready to grow their reach.', icon: TrendingUp, recommended: true },
  { name: 'Business', price: '₹9,999', yearlyPrice: '₹1,19,988', detail: 'Up to 500 active partners', description: 'For established, growing partner teams.', icon: Layers3 },
  { name: 'Enterprise', price: 'Custom', yearlyPrice: 'Custom', detail: 'For larger partner programs', description: 'For more complex partnership needs.', icon: Sparkles },
];

export default function PricingPlans() {
  const [billing, setBilling] = useState('monthly');
  const yearly = billing === 'yearly';
  return <section id="pricing" className="bg-[#f5f7f1] py-20 text-[#16241f] sm:py-28">
    <div className="gp-section-container mx-auto max-w-[1440px]">
      <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
        <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">Pricing built for progress</p><h2 className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.05] tracking-[-0.045em] sm:text-5xl">Start where you are.<br />Grow from there.</h2><p className="mt-5 max-w-lg text-sm leading-7 text-[#66746a]">Thoughtful plans for companies at every stage of their partner journey.</p></div>
        <div role="group" aria-label="Billing period" className="flex w-fit items-center rounded-full border border-[#d4e1cf] bg-white p-1 text-sm shadow-[0_3px_10px_rgba(28,48,37,.035)]">
          {[['monthly', 'Monthly'], ['yearly', 'Yearly']].map(([value, label]) => <button key={value} type="button" onClick={() => setBilling(value)} aria-pressed={billing === value} className={`min-w-[100px] rounded-full px-5 py-2.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#668c4b] ${billing === value ? 'bg-[#1c3025] text-white' : 'text-[#617465]'}`}>{label}</button>)}
        </div>
      </div>
      <div aria-live="polite" className="mt-6 min-h-5 text-xs text-[#748277]">{yearly ? 'Annual prices shown are illustrative placeholders and are not final.' : 'Prices shown are per month for company plans.'}</div>
      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {plans.map(({ name, price, yearlyPrice, detail, description, icon: Icon, recommended }) => <article key={name} className={`flex min-h-[390px] flex-col rounded-xl border p-6 sm:p-7 ${recommended ? 'border-[#9eb994] bg-[#eaf2e5]' : 'border-[#dce4d8] bg-white'}`}>
          <div className="flex items-start justify-between gap-3"><span className={`flex h-11 w-11 items-center justify-center rounded-lg ${recommended ? 'bg-[#d7e8ce] text-[#365a37]' : 'bg-[#f0f5ed] text-[#5c8050]'}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>{recommended && <span className="rounded-full bg-[#d7e8ce] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.07em] text-[#365c35]">Recommended</span>}</div>
          <h3 className="mt-6 text-base font-semibold tracking-tight text-[#1c3025]">{name}</h3><p className="mt-2 min-h-[48px] text-sm leading-6 text-[#758278]">{description}</p>
          <div className="mt-5 min-h-[62px]"><div className="flex flex-wrap items-baseline gap-1.5"><span className={`font-semibold tracking-[-.045em] text-[#16241f] ${yearly && name !== 'Enterprise' ? 'text-[30px]' : 'text-[34px]'}`}>{yearly ? yearlyPrice : price}</span>{price !== 'Custom' && <span className="text-xs text-[#7b897d]">/ {yearly ? 'year' : 'month'}</span>}</div>{yearly && name !== 'Enterprise' && <p className="mt-1 text-xs text-[#728174]">Illustrative annual price</p>}</div>
          <div className="my-5 border-t border-[#dce7d7]" /><p className="flex items-start gap-2.5 text-sm font-medium leading-5 text-[#405346]"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e1eedb]"><Check className="h-3 w-3 text-[#4e7747]" aria-hidden="true" /></span>{detail}</p>
          <a href={name === 'Enterprise' ? '#book-demo' : '#for-companies'} className={`mt-7 flex min-h-11 items-center justify-between rounded-md px-4 text-sm font-semibold ${recommended ? 'bg-[#1c3025] text-white hover:bg-[#3c5c41]' : 'border border-[#d6e1d2] bg-white text-[#1c3025] hover:bg-[#f7faf5]'}`}>{name === 'Enterprise' ? 'Talk to our team' : 'Request registration'} <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></a>
        </article>)}
      </div>
      <p className="mt-6 text-xs leading-5 text-[#788579]">Affiliate commissions are separate. Applicable taxes and payment-provider charges, if any, are additional.</p>
    </div>
  </section>;
}
