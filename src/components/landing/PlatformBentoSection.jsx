import { ArrowUpRight, Check, Layers3, Link2, ShieldCheck, WalletCards } from 'lucide-react';

const BARS = [36, 58, 44, 72, 62, 86, 78, 94];

export default function PlatformBentoSection() {
  return (
    <section className="bg-[#ffffff] py-20 lg:py-24">
      <div className="gp-section-container">
        <div data-reveal className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">One connected workspace</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            Everything feels simple because the complex work happens underneath.
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            From discovery to attribution and payout, every role gets a focused view without losing the shared source of truth.
          </p>
        </div>

        <div data-stagger className="mt-10 grid gap-5 lg:grid-cols-12">
          <article className="gp-interactive-card relative overflow-hidden rounded-lg border border-slate-200 bg-[#fdfdfd] p-7 lg:col-span-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              <Layers3 className="h-5 w-5" />
            </div>
            <h3 className="mt-6 text-xl font-semibold text-slate-950">Performance that stays understandable</h3>
            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-600">See attributed revenue, conversion velocity, and partner contribution without exporting another spreadsheet.</p>
            <div className="mt-8 rounded-lg border border-slate-200 bg-[#fdfdfd] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">Attributed revenue</p>
                  <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">₹8,42,600</p>
                </div>
                <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-600">+18.4%</span>
              </div>
              <div className="mt-6 flex h-28 items-end gap-2">
                {BARS.map((height, index) => (
                  <div key={index} className="flex-1 rounded-t-md bg-brand-500/15 p-0.5">
                    <div className="w-full rounded-t-sm bg-brand-500" style={{ height: `${height}px` }} />
                  </div>
                ))}
              </div>
            </div>
          </article>

          <article className="gp-interactive-card rounded-lg border border-slate-200 bg-[#fdfdfd] p-7 text-[#031d44] lg:col-span-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-6 text-xl font-semibold">Verified before credited</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">A controlled conversion pipeline protects companies and partners from duplicate or unverified events.</p>
            <div className="mt-7 space-y-3">
              {['Referral matched', 'Conversion verified', 'Commission rule applied', 'Ledger entry created'].map((item, index) => (
                <div key={item} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-brand-50 px-3.5 py-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-[10px] font-semibold text-white">{index + 1}</span>
                  <span className="text-xs font-medium text-[#031d44]">{item}</span>
                  <Check className="ml-auto h-3.5 w-3.5 text-brand-600" />
                </div>
              ))}
            </div>
          </article>

          <article className="gp-interactive-card rounded-lg border border-slate-200 bg-[#fdfdfd] p-7 lg:col-span-4">
            <Link2 className="h-6 w-6 text-brand-600" />
            <h3 className="mt-5 text-lg font-semibold text-slate-950">Links and promo codes</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">Every partner gets trackable assets built for their channel.</p>
            <div className="mt-6 rounded-xl border border-dashed border-brand-200 bg-brand-50/60 px-4 py-3 font-mono text-xs text-brand-700">growpartner.co/r/ARJUN20</div>
          </article>

          <article className="gp-interactive-card rounded-lg border border-slate-200 bg-[#fdfdfd] p-7 lg:col-span-4">
            <WalletCards className="h-6 w-6 text-brand-600" />
            <h3 className="mt-5 text-lg font-semibold text-slate-950">Clear payout lifecycle</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">Available, processing, and paid balances stay easy to reconcile.</p>
            <div className="mt-6 flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3 text-xs font-semibold text-brand-700">
              Ready for payout <span>₹24,800</span>
            </div>
          </article>

          <article className="gp-interactive-card rounded-lg border border-slate-200 bg-[#fdfdfd] p-7 text-[#031d44] lg:col-span-4">
            <ArrowUpRight className="h-6 w-6 text-slate-600" />
            <h3 className="mt-5 text-lg font-semibold">Built for multiple brands</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">Partners manage separate programs and earnings without juggling accounts.</p>
            <div className="mt-6 flex -space-x-2">
              {['NP', 'CL', 'LG', 'MM'].map((item) => (
                <span key={item} className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-brand-600 bg-[#fdfdfd] text-[10px] font-bold text-brand-700">{item}</span>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
