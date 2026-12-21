'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const WORDMARK = 'GrowPartner'.split('');

export function GrowPartnerLoader({ fullscreen = true }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading GrowPartner"
      className={
        fullscreen
          ? 'pointer-events-none fixed inset-0 z-[200] flex items-center justify-center bg-white/55 backdrop-blur-md px-6'
          : 'flex min-h-[260px] w-full items-center justify-center bg-white/55 backdrop-blur-md px-6 py-12'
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

export function GrowPartnerSplash() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(false);
      return;
    }
    const timer = setTimeout(() => setVisible(false), 1850);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="gp-boot-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none fixed inset-0 z-[200]"
        >
          <GrowPartnerLoader fullscreen />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
