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
          ? 'fixed inset-0 z-[200] flex items-center justify-center bg-white/55 px-6 backdrop-blur-md'
          : 'flex min-h-[260px] w-full items-center justify-center bg-white/55 px-6 py-12 backdrop-blur-md'
      }
    >
      <div className="flex select-none items-baseline text-3xl tracking-[-0.04em] sm:text-5xl">
        {WORDMARK.map((char, index) => (
          <span
            key={`${char}-${index}`}
            style={{ animationDelay: `${index * 45}ms` }}
            className={`gp-loader-char inline-block ${
              index < 4 ? 'font-medium text-[#031d44]' : 'font-bold text-[#04395e]'
            }`}
          >
            {char}
          </span>
        ))}
      </div>
    </div>
  );
}
