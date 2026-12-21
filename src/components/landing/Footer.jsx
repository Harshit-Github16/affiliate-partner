import Link from 'next/link';
import BrandLogo from '@/components/ui/BrandLogo';

export default function Footer() {
  return (
    <footer className="w-full border-t border-slate-800 bg-[#021533] py-12 text-white">
      <div className="gp-section-container">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo dark />
            <p className="text-sm leading-relaxed text-slate-300">
              Multi-tenant affiliate and influencer partnership management with consent-aware SDK tracking, HMAC-verified webhooks, and immutable ledger payouts.
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-white">Platform</p>
            <ul className="space-y-1.5 text-slate-300">
              <li><a href="#workflow" className="hover:text-white">How It Works</a></li>
              <li><a href="#estimator" className="hover:text-white">Commission Simulator</a></li>
              <li><a href="#developers" className="hover:text-white">SDK &amp; S2S Webhooks</a></li>
              <li><a href="#companies" className="hover:text-white">Public Programs</a></li>
              <li><a href="#pricing" className="hover:text-white">Pricing</a></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-white">Portals</p>
            <ul className="space-y-1.5 text-slate-300">
              <li><Link href="/login" className="hover:text-white">Sign In</Link></li>
              <li><Link href="/register" className="hover:text-white">Affiliate Registration</Link></li>
              <li><Link href="/forgot-password" className="hover:text-white">Reset Password</Link></li>
              <li><a href="#for-companies" className="hover:text-white">Company Onboarding</a></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-white">Developers &amp; Support</p>
            <ul className="space-y-1.5 text-slate-300">
              <li><a href="/sdk/v1.js" className="hover:text-white">JavaScript SDK v1.js</a></li>
              <li><a href="#steps" className="hover:text-white">Enrollment Steps</a></li>
              <li><a href="#faq" className="hover:text-white">FAQ</a></li>
              <li><a href="#contact" className="hover:text-white">Contact Us</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} GrowPartner. All rights reserved.</p>
          <p>Argon2id Auth · HMAC-SHA256 S2S · AES-256-GCM Encrypted Payouts</p>
        </div>
      </div>
    </footer>
  );
}
