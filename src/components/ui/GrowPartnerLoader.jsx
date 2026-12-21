'use client';

const WORDMARK = 'GrowPartner'.split('');

export function GrowPartnerLoader({ fullscreen = true }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading GrowPartner"
      className={
        fullscreen
          ? 'fixed inset-0 z-[200] flex items-center justify-center bg-[#f7f9f5]/95 px-6 backdrop-blur-sm'
          : 'flex min-h-[260px] w-full items-center justify-center bg-[#f7f9f5] px-6 py-12'
      }
    >
      <div className="flex select-none flex-col items-center gap-5">
       <div className="flex items-baseline text-2xl tracking-[-0.04em] sm:text-3xl">
        {WORDMARK.map((char, index) => (
          <span
            key={`${char}-${index}`}
            style={{ animationDelay: `${index * 45}ms` }}
            className={`gp-loader-char inline-block ${
              index < 4 ? 'font-medium text-[#496a3f]' : 'font-bold text-[#1c3025]'
            }`}
          >
            {char}
          </span>
        ))}
       </div>
       <div aria-hidden="true" className="h-1 w-24 overflow-hidden rounded-full bg-[#e3ebdf]"><div className="gp-loader-progress h-full w-1/2 rounded-full bg-[#789d69]" /></div>
       <span className="text-xs font-medium tracking-wide text-[#788979]">Preparing your workspace</span>
      </div>
    </div>
  );
}
