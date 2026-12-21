'use client';

import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { CheckCircle2, Code2, IndianRupee, KeyRound, Lock, RefreshCw, ShieldCheck, Wallet } from 'lucide-react';

const CAPABILITIES = [
  { icon: Code2, label: 'Lightweight JS SDK v1', detail: 'Consent-aware ?ref= & manual promo attribution' },
  { icon: ShieldCheck, label: 'HMAC-SHA256 S2S', detail: '5-minute replay protection & eventId idempotency' },
  { icon: IndianRupee, label: 'Integer Ledger Accounting', detail: 'Zero floating-point math across payouts' },
  { icon: RefreshCw, label: 'Auto Refund Reversals', detail: 'Proportional partial & full reversal ledger entries' },
  { icon: KeyRound, label: 'Multi-Brand Promo Codes', detail: 'Isolated codes & rules per company partnership' },
  { icon: Lock, label: 'AES-256-GCM Payout Vault', detail: 'Encrypted Bank, IFSC, UPI & PAN storage' },
  { icon: Wallet, label: 'Full & Partial Withdrawals', detail: 'Pending -> Approved -> Processing -> Paid workflow' },
  { icon: CheckCircle2, label: 'Public or Private Brands', detail: 'Control which companies appear in affiliate discovery' },
];

export default function InfinitePartnerShowcase() {
  const trackRef = useRef(null);
  const tweenRef = useRef(null);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const context = gsap.context(() => {
      gsap.set(track, { xPercent: 0 });
      tweenRef.current = gsap.to(track, {
        xPercent: -50,
        duration: 34,
        ease: 'none',
        repeat: -1,
      });
    }, track);

    return () => context.revert();
  }, []);

  return (
    <section className="gp-bg-navy w-full overflow-hidden border-b border-slate-800 py-8 text-white">
      <div
        className="w-full overflow-hidden"
        onMouseEnter={() => tweenRef.current?.pause()}
        onMouseLeave={() => tweenRef.current?.resume()}
      >
        <div ref={trackRef} className="flex w-max items-center will-change-transform">
          {[0, 1].map((dup) => (
            <div key={dup} aria-hidden={dup === 1} className="flex shrink-0 items-center">
              {CAPABILITIES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={`${dup}-${item.label}`}
                    className="mx-3 flex w-72 shrink-0 items-center gap-3.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 backdrop-blur-sm"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">{item.label}</p>
                      <p className="truncate text-[11px] text-slate-300">{item.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
