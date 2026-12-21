import Link from 'next/link';
import BrandLogo from '@/components/ui/BrandLogo';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 py-12 text-white">
      <div className="gp-section-container">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <BrandLogo dark />
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              Enterprise affiliate and influencer partnership infrastructure with verified S2S
              tracking and automated ledger accounting.
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-white">Platform</p>
            <ul className="space-y-1.5 text-slate-400">
              <li><a href="#partners" className="hover:text-white">Partner earning models</a></li>
              <li><a href="#companies" className="hover:text-white">Partner programs</a></li>
              <li><a href="#for-companies" className="hover:text-white">Company onboarding</a></li>
              <li><a href="#why-us" className="hover:text-white">Why GrowPartner</a></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-white">Portals</p>
            <ul className="space-y-1.5 text-slate-400">
              <li><Link href="/login" className="hover:text-white">Sign In</Link></li>
              <li><Link href="/register" className="hover:text-white">Affiliate Registration</Link></li>
              <li><Link href="/forgot-password" className="hover:text-white">Reset Password</Link></li>
              <li><a href="#for-companies" className="hover:text-white">Company Registration</a></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-white">Resources</p>
            <ul className="space-y-1.5 text-slate-400">
              <li><a href="#steps" className="hover:text-white">How to Enrol</a></li>
              <li><a href="#faq" className="hover:text-white">FAQ</a></li>
              <li><a href="/sdk/v1.js" className="hover:text-white">JavaScript SDK v1</a></li>
              <li><a href="#for-companies" className="hover:text-white">Request Onboarding</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} GrowPartner. All rights reserved.</p>
          <p>Argon2id Auth · HMAC-SHA256 S2S · AES-256-GCM Encrypted Payouts</p>
        </div>
      </div>
    </footer>
  );
}
