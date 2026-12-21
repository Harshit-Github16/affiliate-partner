'use client';

import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowUpRight, CheckCircle2, IndianRupee, Radio } from 'lucide-react';

const BRANDS = [
  { name: 'NexaPay', initials: 'NP', category: 'FinTech', tone: 'bg-brand-600' },
  { name: 'Cloudly', initials: 'CL', category: 'SaaS', tone: 'bg-brand-600' },
  { name: 'LearnGrid', initials: 'LG', category: 'EdTech', tone: 'bg-brand-600' },
  { name: 'MarketMint', initials: 'MM', category: 'Investing', tone: 'bg-brand-600' },
  { name: 'FlowDesk', initials: 'FD', category: 'Productivity', tone: 'bg-brand-600' },
  { name: 'ScaleStack', initials: 'SS', category: 'Developer tools', tone: 'bg-brand-600' },
];

const ACTIVITY = [
  { partner: 'Finance with Aarav', brand: 'NexaPay', amount: '₹4,250', type: 'Sale verified' },
  { partner: 'SaaS Insider', brand: 'Cloudly', amount: '₹2,800', type: 'Renewal earned' },
  { partner: 'Career Compass', brand: 'LearnGrid', amount: '₹3,600', type: 'Promo conversion' },
  { partner: 'Smart Money Club', brand: 'MarketMint', amount: '₹5,100', type: 'Sale verified' },
  { partner: 'Build Better', brand: 'FlowDesk', amount: '₹1,950', type: 'Renewal earned' },
];

function InfiniteRow({ children, direction = 1, duration = 30, className = '' }) {
  const trackRef = useRef(null);
  const tweenRef = useRef(null);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const context = gsap.context(() => {
      gsap.set(track, { xPercent: direction === 1 ? 0 : -50 });
      tweenRef.current = gsap.to(track, {
        xPercent: direction === 1 ? -50 : 0,
        duration,
        ease: 'none',
        repeat: -1,
      });
    }, track);

    return () => context.revert();
  }, [direction, duration]);

  return (
    <div
      className={`overflow-hidden ${className}`}
      onMouseEnter={() => tweenRef.current?.pause()}
      onMouseLeave={() => tweenRef.current?.resume()}
    >
      <div ref={trackRef} className="flex w-max will-change-transform">
        <div className="flex shrink-0">{children}</div>
        <div className="flex shrink-0" aria-hidden="true">{children}</div>
      </div>
    </div>
  );
}

export default function InfinitePartnerShowcase() {
  return (
    <section className="overflow-hidden border-y border-slate-200 bg-white py-20 lg:py-24">
      <div className="gp-section-container">
      <div data-reveal className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">A growing partner network</p>
        <h2 className="mx-auto mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          Brands find the right voices. Partners find programs worth promoting.
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600">
          Discover the connections behind a partner program, from the first referral to recorded earnings.
        </p>
      </div>

      <div className="gp-network-frame mt-10">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div className="flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-brand-600" /><span className="text-xs font-semibold uppercase tracking-widest text-brand-600">Partner network</span></div>
        <span className="text-[11px] text-slate-500">Illustrative programs & earnings</span>
      </div>
      <InfiniteRow duration={32} className="mt-5">
        {BRANDS.map((brand, index) => (
          <div key={`${brand.name}-${index}`} className="mx-2 flex w-64 shrink-0 items-center gap-3 rounded-lg border border-slate-200 bg-[#fdfdfd] px-4 py-4 shadow-sm">
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-xs font-bold text-white ${brand.tone}`}>
              {brand.initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-950">{brand.name}</p>
              <p className="mt-0.5 text-xs text-slate-500">{brand.category} partner program</p>
            </div>
            <ArrowUpRight className="ml-auto h-4 w-4 text-slate-400" />
          </div>
        ))}
      </InfiniteRow>

      <InfiniteRow direction={-1} duration={38} className="mt-4">
        {ACTIVITY.map((item, index) => (
          <div key={`${item.partner}-${index}`} className="mx-2 flex w-[340px] shrink-0 items-center gap-3 rounded-lg border border-slate-200 bg-[#fdfdfd] px-4 py-3.5 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-600">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-900">{item.partner}</p>
              <p className="mt-0.5 truncate text-[11px] text-slate-500">{item.type} · {item.brand}</p>
            </div>
            <span className="inline-flex items-center font-mono text-xs font-semibold text-brand-600">
              <IndianRupee className="h-3 w-3" />{item.amount.replace('₹', '')}
            </span>
          </div>
        ))}
      </InfiniteRow>

      <div className="mx-auto flex items-center justify-between gap-2 px-5 py-5 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-2"><Radio className="h-3.5 w-3.5 text-brand-600" /> Sample network activity</span><span>Hover to pause</span>
      </div>
      </div>
      </div>
    </section>
  );
}
