import Link from 'next/link';
import BrandLogo from '@/components/ui/BrandLogo';

export default function Footer() {
  return (
    <footer className="w-full border-t border-[#3a5241] bg-[#1c3025] py-14 text-white">
      <div className="gp-section-container mx-auto max-w-[1440px]">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3.5">
            <BrandLogo dark />
            <p className="text-sm leading-relaxed text-white/60">
              A better place for companies, creators, and affiliates to build partnerships and grow together.
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <p className="font-semibold text-white">Platform</p>
            <ul className="space-y-2 text-white/60">
              <li><a href="#workflow" className="transition-colors hover:text-white">Platform</a></li>
              <li><a href="#companies" className="transition-colors hover:text-white">Partnerships</a></li>
              <li><a href="#developers" className="transition-colors hover:text-white">For Developers</a></li>
              <li><a href="#pricing" className="transition-colors hover:text-white">Pricing</a></li>
            </ul>
          </div>

          <div className="space-y-3 text-sm">
            <p className="font-semibold text-white">Portals</p>
            <ul className="space-y-2 text-white/60">
              <li><Link href="/login" className="transition-colors hover:text-white">Sign In</Link></li>
              <li><Link href="/register" className="transition-colors hover:text-white">Affiliate Registration</Link></li>
              <li><Link href="/forgot-password" className="transition-colors hover:text-white">Reset Password</Link></li>
              <li><a href="#for-companies" className="transition-colors hover:text-white">Company Onboarding</a></li>
            </ul>
          </div>

          <div className="space-y-3 text-sm">
            <p className="font-semibold text-white">Developers &amp; Support</p>
            <ul className="space-y-2 text-white/60">
              <li><a href="/sdk/v1.js" className="transition-colors hover:text-white">JavaScript SDK v1.js</a></li>
              <li><a href="#steps" className="transition-colors hover:text-white">Enrollment Steps</a></li>
              <li><a href="#faq" className="transition-colors hover:text-white">FAQ</a></li>
              <li><a href="#for-companies" className="transition-colors hover:text-white">Contact our team</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#3a4241] pt-6 text-xs text-white/50">
          <p>© {new Date().getFullYear()} GrowPartner. All rights reserved.</p>
          <p>Built for better partnerships.</p>
        </div>
      </div>
    </footer>
  );
}
