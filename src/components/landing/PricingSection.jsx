import { ArrowRight, Check } from 'lucide-react';

const plans = [
  { name: 'Starter', price: '₹1,999', audience: 'For companies launching their first partner program.', partners: 'Up to 25 active partners' },
  { name: 'Growth', price: '₹4,999', audience: 'For growing teams building a larger partner network.', partners: 'Up to 100 active partners', featured: true },
  { name: 'Business', price: '₹9,999', audience: 'For established programs working with more partners.', partners: 'Up to 500 active partners' },
  { name: 'Enterprise', price: 'Custom', audience: 'For larger programs with individual requirements.', partners: 'Higher partner volume' },
];

export default function PricingSection() {
  return (
    <section id="pricing" className="w-full border-b border-slate-200 bg-white py-20 lg:py-24">
      <div className="gp-section-container">
        <div data-reveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#04395e]">Pricing for companies</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#031d44] sm:text-4xl">A plan for every stage of your partner program.</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">Choose a monthly plan based on the size of your partner network. Our team will help you get started.</p>
          </div>
          <p className="text-xs text-slate-500">Monthly pricing · Company plans</p>
        </div>

        <div data-stagger className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan, index) => (
            <article key={plan.name} className={`flex h-full flex-col rounded-lg border bg-[#fdfdfd] p-6 ${plan.featured ? 'border-[#031d44] shadow-[0_10px_28px_rgba(3,29,68,0.08)]' : 'border-slate-200'}`}>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#04395e]">{plan.name}</span>
                <span className="font-mono text-xs text-slate-400">0{index + 1}</span>
              </div>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-3xl font-semibold tracking-tight text-[#031d44]">{plan.price}</span>
                {plan.price !== 'Custom' && <span className="text-sm text-slate-500">/ month</span>}
              </div>
              <p className="mt-3 min-h-[3rem] text-sm leading-6 text-slate-600">{plan.audience}</p>
              <div className="mt-6 flex items-start gap-2.5 border-t border-slate-200 pt-5 text-sm font-medium text-[#031d44]">
                <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {plan.partners}
              </div>
              {plan.name === 'Enterprise' && <p className="mt-3 pl-[26px] text-xs leading-5 text-slate-500">Discuss custom integrations and support with our team.</p>}
              <a href="#for-companies" className="gp-button mt-8 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium text-white">
                {plan.name === 'Enterprise' ? 'Talk to our team' : 'Request registration'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
        <p className="mt-6 text-xs leading-6 text-slate-500">Affiliate commissions are paid separately. Applicable taxes and payment-provider charges, if any, are additional.</p>
      </div>
    </section>
  );
}
