import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, CircleDollarSign, Link2, UsersRound } from 'lucide-react';

const capabilities = [
  { number: '01', icon: UsersRound, title: 'Find the right partners', copy: 'Connect your brand with affiliates and creators who understand your audience.' },
  { number: '02', icon: Link2, title: 'Follow every referral', copy: 'Give partners their own links and codes, then track the activity they bring.' },
  { number: '03', icon: CircleDollarSign, title: 'Make every sale count', copy: 'Set commission terms and keep earnings and payout records in one place.' },
];
const plans = [
  { name: 'Starter', price: '₹1,999', detail: 'Up to 25 active partners', description: 'For your first steps into partnerships.', number: '01' },
  { name: 'Growth', price: '₹4,999', detail: 'Up to 100 active partners', description: 'For programs ready to grow their reach.', number: '02' },
  { name: 'Business', price: '₹9,999', detail: 'Up to 500 active partners', description: 'For established, growing partner teams.', number: '03' },
  { name: 'Enterprise', price: 'Custom', detail: 'For larger partner programs', description: 'For more complex partnership needs.', number: '04' },
];
const questions = [
  ['What is GrowPartner?', 'GrowPartner helps companies manage affiliate and creator partnerships, while partners can discover programs and track their referrals and earnings.'],
  ['Who can join as a partner?', 'Affiliate marketers, influencers, creators, and publishers can register and explore available company programs.'],
  ['How do companies get started?', 'Send a company registration request. Our team will review your details and contact you about setting up your workspace.'],
  ['How are commissions calculated?', 'Companies can configure fixed or percentage commission terms for partners. Earnings depend on the program terms and tracked conversions.'],
  ['How are partners paid?', 'Payout timing and payment method depend on the company’s program terms and the payment arrangements available for that partnership.'],
];

function ImagePlaceholder({ label, className = '' }) {
  return <div role="img" aria-label={`${label} image placeholder`} className={`flex items-end rounded-md border border-[#cdd5c8] bg-[#e7ebe3] p-5 ${className}`}><span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#788879]">{label} · Image placeholder</span></div>;
}

export default function PartnershipSections() {
  return <>
    <section id="workflow" className="bg-white py-20 text-[#16241f] sm:py-28">
      <div className="gp-section-container mx-auto max-w-[1440px]">
        <div data-reveal className="grid gap-6 lg:grid-cols-[1fr_0.55fr] lg:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">The partnership platform</p><h2 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-5xl lg:text-6xl">Great partnerships deserve a better way to grow.</h2></div><p className="max-w-md text-base leading-7 text-[#617065]">From the first introduction to the next conversion, keep the people and progress behind your program connected.</p></div>
        <div data-stagger className="mt-12 grid gap-4 md:grid-cols-3 lg:mt-16">{capabilities.map(({ number, icon: Icon, title, copy }) => <article key={number} className="flex flex-col rounded-md border border-[#dce3d9] bg-[#fafbf8] p-4"><ImagePlaceholder label={title} className="aspect-[4/3]" /><div className="px-2 pb-3 pt-6"><div className="flex items-center justify-between text-[#78906d]"><span className="font-mono text-xs">{number} / 03</span><Icon className="h-5 w-5" /></div><h3 className="mt-5 text-2xl font-semibold tracking-tight">{title}</h3><p className="mt-3 text-sm leading-6 text-[#66746a]">{copy}</p></div></article>)}</div>
      </div>
    </section>

    <section id="companies" className="bg-[#e9eee4] py-20 text-[#16241f] sm:py-28"><div className="gp-section-container mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-2 lg:items-center lg:gap-24"><ImagePlaceholder label="Partner network" className="min-h-[320px] sm:min-h-[470px]" /><div data-reveal><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">Made for connection</p><h2 className="mt-5 text-4xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-5xl">The right partners make all the difference.</h2><p className="mt-6 max-w-lg text-base leading-7 text-[#5c6d60]">Bring your existing partners on board or explore opportunities across companies, creators, and affiliates. Build relationships around the audiences and products that fit.</p><a href="#for-companies" className="mt-8 inline-flex items-center gap-3 border-b border-[#16241f] pb-2 text-sm font-semibold">Explore GrowPartner <ArrowUpRight className="h-4 w-4" /></a></div></div></section>

    <section id="steps" className="bg-[#f7f8f4] py-20 text-[#16241f] sm:py-28"><div className="gp-section-container mx-auto max-w-[1440px]"><div data-reveal className="max-w-3xl"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">A simpler way forward</p><h2 className="mt-5 text-4xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-5xl">From introduction to impact.</h2></div><div data-stagger className="mt-12 grid border-t border-[#ced8cb] md:grid-cols-3">{[['01','Get connected','Companies create their workspace. Partners join and explore available programs.'],['02','Share with confidence','Approved partners share their unique links or promo codes with their audience.'],['03','See the results','Follow attributed activity and commission records from your dashboard.']].map(([n,title,copy]) => <div key={n} className="border-b border-[#ced8cb] py-8 pr-8 md:border-b-0 md:border-r md:pl-8 md:first:pl-0 md:last:border-r-0"><span className="font-mono text-sm text-[#78906d]">{n}</span><h3 className="mt-8 text-2xl font-semibold tracking-tight">{title}</h3><p className="mt-3 max-w-sm text-sm leading-6 text-[#66746a]">{copy}</p></div>)}</div></div></section>

    <section id="developers" className="bg-[#1c3025] py-20 text-white sm:py-28"><div className="gp-section-container mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-2 lg:items-center lg:gap-24"><div data-reveal><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#b9d49e]">Built for your business</p><h2 className="mt-5 text-4xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-5xl">Your program, connected to the tools you already use.</h2><p className="mt-6 max-w-lg text-base leading-7 text-white/70">Use the GrowPartner SDK and server integration to connect referral activity with your existing customer and purchase flows.</p><a href="#for-companies" className="mt-8 inline-flex items-center gap-3 rounded-md bg-[#d9efc4] px-6 py-3.5 text-sm font-semibold text-[#1c3025] hover:bg-white">Get started <ArrowRight className="h-4 w-4" /></a></div><ImagePlaceholder label="Platform preview" className="min-h-[330px] border-[#647969] bg-[#2c4435] text-white sm:min-h-[430px]" /></div></section>

    <section id="pricing" className="bg-[#f5f7f1] py-20 text-[#16241f] sm:py-28">
      <div className="gp-section-container mx-auto max-w-[1440px]">
        <div data-reveal className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">Pricing built for progress</p><h2 className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.05] tracking-[-0.045em] sm:text-5xl">Start where you are.<br />Grow from there.</h2><p className="mt-5 max-w-lg text-sm leading-7 text-[#66746a]">Thoughtful plans for companies at every stage of their partner journey.</p></div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#d1dfca] bg-white px-4 py-2 text-xs font-medium text-[#496252]"><span className="h-1.5 w-1.5 rounded-full bg-[#83a970]" /> Monthly company plans</span>
        </div>
        <div data-stagger className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => <article key={plan.name} className={`group flex min-h-[360px] flex-col rounded-xl border p-7 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(28,48,37,.09)] ${plan.name === 'Growth' ? 'border-[#a6be9c] bg-[#edf4e8]' : 'border-[#dce4d8] bg-white'}`}>
            <div className="flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-[0.15em] text-[#64845c]">{plan.name}</span><span className="font-mono text-xs text-[#a1afa1]">{plan.number}</span></div>
            <div className="mt-8 flex items-baseline gap-1"><span className="text-[36px] font-semibold tracking-[-0.045em] text-[#16241f]">{plan.price}</span>{plan.price !== 'Custom' && <span className="text-sm text-[#7b897d]">/mo</span>}</div>
            <p className="mt-3 min-h-[42px] text-sm leading-6 text-[#758278]">{plan.description}</p>
            <div className="my-6 h-px bg-[#e0e8dd]" />
            <p className="flex items-start gap-2.5 text-sm font-medium text-[#405346]"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e5efdf]"><Check className="h-3 w-3 text-[#4e7747]" /></span>{plan.detail}</p>
            <a href="#for-companies" className={`mt-auto flex min-h-11 items-center justify-between rounded-md px-4 text-sm font-semibold transition ${plan.name === 'Growth' ? 'bg-[#1c3025] text-white hover:bg-[#3c5c41]' : 'border border-[#d6e1d2] bg-white text-[#1c3025] hover:border-[#94ad8c] hover:bg-[#f7faf5]'}`}>{plan.name === 'Enterprise' ? 'Talk to our team' : 'Request registration'} <ArrowUpRight className="h-4 w-4" /></a>
          </article>)}
        </div>
        <p className="mt-6 text-xs leading-5 text-[#788579]">Affiliate commissions are separate. Applicable taxes and payment-provider charges, if any, are additional.</p>
      </div>
    </section>

    <section id="faq" className="bg-[#f0f3ed] py-20 text-[#16241f] sm:py-28"><div className="gp-section-container mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20"><div data-reveal><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">Good to know</p><h2 className="mt-5 text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">Questions? Start here.</h2><p className="mt-5 text-sm leading-6 text-[#66746a]">Everything you need to know to begin building better partnerships.</p></div><div className="border-t border-[#cbd5c7]">{questions.map(([question,answer]) => <details key={question} className="group border-b border-[#cbd5c7]"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-6 text-base font-semibold [&::-webkit-details-marker]:hidden">{question}<span className="text-2xl font-light group-open:rotate-45">+</span></summary><p className="max-w-2xl pb-6 text-sm leading-7 text-[#66746a]">{answer}</p></details>)}</div></div></section>

    <section className="bg-[#dceacb] py-20 text-[#16241f] sm:py-24"><div className="gp-section-container mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-8"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">Grow together</p><h2 className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-5xl">Your next great partnership starts here.</h2></div><Link href="/register" className="inline-flex items-center gap-3 rounded-md bg-[#1c3025] px-6 py-4 text-sm font-semibold text-white hover:bg-[#3c5c41]">Join as a partner <ArrowUpRight className="h-4 w-4" /></Link></div></section>
  </>;
}
