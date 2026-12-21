'use client';

import { useState } from 'react';
import Link from 'next/link';
import BrandLogo from '@/components/ui/BrandLogo';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui';

const NAV_LINKS = [
  { href: '#workflow', label: 'How It Works' },
  { href: '#estimator', label: 'Earn & Simulate' },
  { href: '#developers', label: 'SDK & S2S' },
  { href: '#companies', label: 'Programs' },
  { href: '#for-companies', label: 'For Companies' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#faq', label: 'FAQ' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/90 text-[#031d44] backdrop-blur-xl">
      <div className="gp-section-container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <BrandLogo />
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-slate-200/80 bg-[#f4f7fb] p-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-white hover:text-[#031d44]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex shrink-0">
          <Link href="/login">
            <Button variant="ghost" size="sm" className="text-slate-700 hover:bg-[#f4f7fb] hover:text-[#031d44]">
              Sign In
            </Button>
          </Link>
          <Link href="/register">
            <Button variant="primary" size="sm">
              Join as Partner
            </Button>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
          className="rounded-xl border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-[#f4f7fb] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="space-y-3 border-t border-slate-200 bg-white px-5 py-4 lg:hidden">
          <div className="flex flex-col space-y-1.5">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-[#f4f7fb] hover:text-[#031d44]"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="flex gap-2 border-t border-slate-200 pt-3">
            <Link href="/login" className="flex-1">
              <Button variant="secondary" className="w-full" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/register" className="flex-1">
              <Button className="w-full" size="sm">
                Join Free
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
