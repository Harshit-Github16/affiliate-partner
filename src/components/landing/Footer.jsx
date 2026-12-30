import Link from 'next/link';
import BrandLogo from '@/components/ui/BrandLogo';
import { Instagram, Linkedin, Youtube } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative w-full bg-[#1c3025] pt-10 text-white">
      <svg aria-hidden="true" className="pointer-events-none absolute bottom-full left-0 h-10 w-full bg-[#f7f8f4] sm:h-14" viewBox="0 0 1440 64" preserveAspectRatio="none">
        <path d="M0 64 C320 22 1120 22 1440 64 L0 64 Z" fill="#1c3025" />
      </svg>
      <div className="gp-section-container mx-auto max-w-[1440px]">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3.5">
            <BrandLogo dark />
            <p className="text-sm leading-relaxed text-white/60">
              A better place for companies, creators, and affiliates to build partnerships and grow together.
            </p>
            <div className="pt-3"><p className="text-xs font-semibold text-white">Follow us on social media</p><div className="mt-3 flex gap-2" aria-label="Social media links coming soon">{[{ name: 'Instagram', Icon: Instagram }, { name: 'LinkedIn', Icon: Linkedin }, { name: 'YouTube', Icon: Youtube }].map(({ name, Icon }) => <span key={name} title={`${name} — coming soon`} aria-label={`${name} coming soon`} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-[#dceacb]"><Icon className="h-4 w-4" aria-hidden="true" /></span>)}</div></div>
          </div>

          <div className="space-y-3 text-sm">
            <p className="font-semibold text-white">Platform</p>
            <ul className="space-y-2 text-white/60">
              <li><a href="/#workflow" className="transition-colors hover:text-white">Platform</a></li>
              <li><a href="/#companies" className="transition-colors hover:text-white">Partnerships</a></li>
              <li><a href="/#developers" className="transition-colors hover:text-white">For Developers</a></li>
              <li><a href="/#pricing" className="transition-colors hover:text-white">Pricing</a></li>
              <li><a href="/#safety" className="transition-colors hover:text-white">Safety Standards</a></li>
            </ul>
          </div>

          <div className="space-y-3 text-sm">
            <p className="font-semibold text-white">Portals</p>
            <ul className="space-y-2 text-white/60">
              <li><Link href="/login" className="transition-colors hover:text-white">Sign In</Link></li>
              <li><Link href="/register" className="transition-colors hover:text-white">Affiliate Registration</Link></li>
              <li><Link href="/forgot-password" className="transition-colors hover:text-white">Reset Password</Link></li>
              <li><a href="/#for-companies" className="transition-colors hover:text-white">Company Onboarding</a></li>
            </ul>
          </div>

          <div className="space-y-3 text-sm">
            <p className="font-semibold text-white">Developers &amp; Support</p>
            <ul className="space-y-2 text-white/60">
              <li><Link href="/docs" className="transition-colors hover:text-white">Documentation</Link></li>
              <li><a href="/sdk/v1.js" className="transition-colors hover:text-white">JavaScript SDK v1.js</a></li>
              <li><a href="/#steps" className="transition-colors hover:text-white">Enrollment Steps</a></li>
              <li><a href="/#faq" className="transition-colors hover:text-white">FAQ</a></li>
              <li><a href="/#for-companies" className="transition-colors hover:text-white">Contact our team</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#3a4241] pt-6 text-xs text-white/50">
          <p>© {new Date().getFullYear()} PartnerZee. All rights reserved.</p>
          <p>Built for better partnerships.</p>
        </div>
      </div>
      <div aria-hidden="true" className="mt-12 w-full px-[2vw] sm:mt-16"><svg className="block h-auto w-full" viewBox="0 0 1000 125" preserveAspectRatio="xMidYMax meet"><text x="500" y="125" textAnchor="middle" textLength="1000" lengthAdjust="spacingAndGlyphs" className="fill-[#dceacb] font-bold" style={{ fontSize: '150px', letterSpacing: '-0.035em' }}>PartnerZee</text></svg></div>
    </footer>
  );
}
