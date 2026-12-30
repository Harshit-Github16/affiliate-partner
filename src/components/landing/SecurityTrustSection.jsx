import Link from 'next/link';
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  EyeOff,
  FileCheck2,
  Fingerprint,
  KeyRound,
  Lock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

const COMPANY_GUARANTEES = [
  {
    icon: KeyRound,
    title: 'Zero Secret Keys in Browser Code',
    desc: 'Your frontend only loads sdk/v1.js with a scoped Publishable Key (pk_live_...). Secret API keys never leave your backend server.',
  },
  {
    icon: EyeOff,
    title: 'Consent-First Script Execution',
    desc: 'Browser attribution stays completely dormant until your site sets window.PartnerZeeConsent = true — respecting cookie consent rules.',
  },
  {
    icon: ShieldCheck,
    title: 'HMAC-SHA256 + 5-Minute Replay Guard',
    desc: 'Every S2S conversion webhook signs the raw request body and timestamp, verified with constant-time comparison to block forged payloads.',
  },
  {
    icon: FileCheck2,
    title: 'Idempotent & Gateway-Safe Design',
    desc: 'PartnerZee never intercepts card details or gateway tokens; only backend-confirmed orders post once per unique eventId.',
  },
];

const PARTNER_GUARANTEES = [
  {
    icon: Lock,
    title: 'AES-256-GCM Encrypted Payout Vault',
    desc: 'Bank account numbers, IFSC, UPI IDs, and PAN numbers are encrypted at rest and masked across every screen and log.',
  },
  {
    icon: CheckCircle2,
    title: 'Immutable Integer Commission Ledger',
    desc: 'Every rupee is tracked in integer minor units (paise) with a locked rule snapshot — historical earnings cannot be altered retroactively.',
  },
  {
    icon: UserCheck,
    title: 'Tamper & Attribution Protection',
    desc: 'Isolated company-partner records prevent cross-tenant leakage, duplicate claims, and unauthorized code changes.',
  },
  {
    icon: Fingerprint,
    title: 'Tracked Settlement References',
    desc: 'Follow withdrawals through Pending, Approved, Processing, and Paid with company-recorded payment UTR references.',
  },
];

const INFRA_STANDARDS = [
  ['Argon2id + HTTP-Only Cookies', 'Memory-hard password hashing & revocable sessions'],
  ['Optional TOTP MFA', 'Authenticator-app protection for admin logins'],
  ['Strict Tenant Isolation', 'Every company record scoped strictly by companyId'],
  ['Immutable Audit Logs', 'Every approval, suspension, and payout transition logged'],
];

export default function SecurityTrustSection() {
  return (
    <section
      id="safety"
      aria-labelledby="safety-standards-title"
      className="border-b border-[#e4eae0] bg-white py-20 text-[#16241f] sm:py-28"
    >
      <div className="gp-section-container mx-auto max-w-[1440px]">
        <div
          data-reveal
          className="grid gap-6 lg:grid-cols-[1.15fr_0.55fr] lg:items-end"
        >
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[#d6e4cf] bg-[#f4f8f1] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#496a3f]">
              <ShieldCheck className="h-3.5 w-3.5" /> Safety &amp; Trust Standards
            </p>
            <h2
              id="safety-standards-title"
              className="mt-5 max-w-4xl text-3xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-5xl"
            >
              Safe code on your website. Verified math in your ledger.
            </h2>
          </div>
          <div className="space-y-4">
            <p className="text-sm leading-7 text-[#5d6e60] sm:text-base">
              Companies need certainty before adding third-party scripts near checkout, and partners need confidence that every referral and bank detail is protected.
            </p>
            <Link
              href="/docs#developers"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1c3025] underline underline-offset-4 hover:text-[#496a3f]"
            >
              Review SDK &amp; HMAC verification specs <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div data-stagger className="mt-12 grid gap-6 lg:grid-cols-2">
          {/* For Companies */}
          <article className="flex flex-col rounded-xl border border-[#d6e2cf] bg-[#f7faf4] p-7 sm:p-9">
            <div className="flex items-center justify-between border-b border-[#dde8d7] pb-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1c3025] text-[#dceacb]">
                  <Building2 className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#496a3f]">
                    For Companies &amp; Engineering Teams
                  </p>
                  <h3 className="text-xl font-semibold tracking-tight text-[#16241f]">
                    Why our SDK &amp; webhook integration is safe
                  </h3>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {COMPANY_GUARANTEES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-lg border border-[#dce6d7] bg-white p-5 transition-colors hover:border-[#9eb994]"
                  >
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#eaf2e5] text-[#1c3025]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h4 className="mt-4 text-sm font-semibold text-[#16241f]">{item.title}</h4>
                    <p className="mt-1.5 text-xs leading-5 text-[#5c6d60]">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </article>

          {/* For Partners */}
          <article className="flex flex-col rounded-xl border border-[#2c4738] bg-[#1c3025] p-7 text-white sm:p-9">
            <div className="flex items-center justify-between border-b border-white/15 pb-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#dceacb] text-[#1c3025]">
                  <Lock className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#b9d49e]">
                    For Affiliates &amp; Creators
                  </p>
                  <h3 className="text-xl font-semibold tracking-tight text-white">
                    Why your earnings &amp; bank details stay protected
                  </h3>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {PARTNER_GUARANTEES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-lg border border-white/15 bg-[#263e30] p-5 transition-colors hover:border-[#b9d49e]/50"
                  >
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-[#dceacb]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h4 className="mt-4 text-sm font-semibold text-white">{item.title}</h4>
                    <p className="mt-1.5 text-xs leading-5 text-white/75">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </article>
        </div>

        {/* Bottom 4-Pillar Platform Security Strip */}
        <div
          data-reveal
          className="mt-6 grid divide-y divide-[#e2eae0] overflow-hidden rounded-xl border border-[#dce4d8] bg-[#fafbf8] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4"
        >
          {INFRA_STANDARDS.map(([title, sub], idx) => (
            <div key={title} className="p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-[#668c4b]">
                  0{idx + 1}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#88a878]" />
              </div>
              <p className="mt-2.5 text-sm font-semibold text-[#16241f]">{title}</p>
              <p className="mt-1 text-xs leading-5 text-[#617065]">{sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
