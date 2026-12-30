'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import BrandLogo from '@/components/ui/BrandLogo';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui';

const NAV_LINKS = [
  { href: '#workflow', label: 'Platform' },
  { href: '#companies', label: 'Partnerships' },
  { href: '#steps', label: 'How it works' },
  { href: '#developers', label: 'For Developers' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#faq', label: 'FAQ' },
  { href: '#safety', label: 'Safety' },
  { href: '#for-companies', label: 'For Companies' },
  { href: '#book-demo', label: 'Book a Demo' },
  { href: '/docs', label: 'Docs' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const hrefFor = (href) => href.startsWith('#') && pathname !== '/' ? `/${href}` : href;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#dfe5dc] bg-[#f5f5f0]/95 text-[#16241f] backdrop-blur-xl">
      <div className="gp-section-container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <BrandLogo />
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 xl:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={hrefFor(link.href)}
              className="rounded-md px-3 py-2 text-xs font-medium text-[#405347] transition-colors hover:bg-white hover:text-[#16241f]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 xl:flex">
          <Link href="/login" className="px-4 py-2 text-xs font-semibold text-[#1c3025]">Sign In</Link>
          <Link href="/register" className="rounded-md bg-[#1c3025] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#3c5c41]">Join as Partner</Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          aria-controls={mobileOpen ? 'mobile-navigation' : undefined}
          className="rounded-lg border border-[#cbd5c9] bg-white p-2 text-[#1c3025] xl:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div id="mobile-navigation" className="max-h-[calc(100vh-4rem)] space-y-3 overflow-y-auto border-t border-[#dfe5dc] bg-[#f5f5f0] px-5 py-4 text-[#16241f] xl:hidden">
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={hrefFor(link.href)}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#405347] hover:bg-white"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="flex gap-2.5 border-t border-[#3a4241] pt-3">
            <Link href="/login" className="flex-1">
              <Button variant="primary" className="w-full" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/register" className="flex-1">
              <Button variant="contrast" className="w-full" size="sm">
                Join Free
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
