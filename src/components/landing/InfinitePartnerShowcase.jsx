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
        duration: 36,
        ease: 'none',
        repeat: -1,
      });
    }, track);

    return () => context.revert();
  }, []);

  return (
    <section className="w-full overflow-hidden border-b border-[#3a4241] bg-[#273332] py-7 text-white">
      <div
        className="w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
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
                    className="mx-2.5 flex w-76 shrink-0 items-center gap-3.5 rounded-xl border border-[#3a4241] bg-[#142423] px-4 py-3.5 transition-colors hover:border-white/25"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#3a4241] bg-[#273332] text-white">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">{item.label}</p>
                      <p className="truncate text-[11px] text-white/60">{item.detail}</p>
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
