const GUARANTEES = [
  ['01', '5-minute replay window', 'Strict timestamp + rawBody HMAC verification on every webhook'],
  ['02', 'Idempotent eventId', 'Zero duplicate commissions on retried payment deliveries'],
  ['03', 'Integer paise ledger', 'Immutable credit, reversal & payout accounting entries'],
  ['04', 'First & Last-Click', 'Configurable attribution window & priority policy per brand'],
];

export default function DeveloperArchitectureSection() {
  return (
    <section id="developers" className="gp-bg-mist w-full border-b border-[#3a4241]/80 py-20 text-white lg:py-24">
      <div className="gp-section-container space-y-12">
        <div data-reveal className="mx-auto max-w-3xl space-y-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">
            Developer &amp; Financial Engine
          </p>
          <h2 className="text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
            Drop-in browser SDK paired with HMAC-verified S2S accounting.
          </h2>
          <p className="text-base leading-7 text-white/68">
            Frontend attribution stays consent-aware and isolated to your Publishable Key, while every payment, renewal, and refund is verified server-to-server using your Secret API Key and HMAC-SHA256 signatures.
          </p>
        </div>

        <div data-stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GUARANTEES.map(([num, title, sub]) => (
            <div
              key={title}
              className="group rounded-2xl border border-[#3a4241] bg-[#142423] p-6 text-center shadow-[0_12px_36px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25"
            >
              <span className="inline-block font-mono text-[11px] font-medium tracking-widest text-white/45 transition-colors group-hover:text-white/75">
                {num}
              </span>
              <p className="mt-3 text-base font-semibold tracking-tight text-white">{title}</p>
              <p className="mt-2 text-xs leading-relaxed text-white/65">{sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
