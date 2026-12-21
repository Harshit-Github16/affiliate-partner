const GUARANTEES = [
  ['5-minute replay window', 'Strict timestamp + rawBody HMAC verification'],
  ['Idempotent eventId', 'Zero duplicate commissions on webhook retries'],
  ['Integer paise ledger', 'Immutable credit, reversal & payout entries'],
  ['First & Last-Click', 'Configurable attribution window & priority policy'],
];

export default function DeveloperArchitectureSection() {
  return (
    <section id="developers" className="gp-bg-navy w-full border-b border-slate-800 py-20 text-white lg:py-24">
      <div className="gp-section-container space-y-10">
        <div data-reveal className="mx-auto max-w-3xl space-y-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#93aec6]">
            Developer &amp; Financial Engine
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Drop-in browser SDK paired with HMAC-verified S2S accounting.
          </h2>
          <p className="text-base leading-7 text-slate-300">
            Frontend attribution stays consent-aware and isolated to your Publishable Key, while every payment, renewal, and refund is verified server-to-server using your Secret API Key and HMAC-SHA256 signatures.
          </p>
        </div>

        <div data-stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GUARANTEES.map(([title, sub]) => (
            <div key={title} className="rounded-xl border border-white/10 bg-white/[0.05] p-5 text-center">
              <p className="text-sm font-semibold text-white">{title}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
