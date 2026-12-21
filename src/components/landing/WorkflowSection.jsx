import { Building2, ShieldCheck, Users } from 'lucide-react';

const ROLES = [
  {
    step: '01',
    icon: ShieldCheck,
    role: 'Super Admin Governance',
    headline: 'Provision brands and control visibility',
    points: [
      'Register company workspaces and Company Admin credentials',
      'Toggle Public vs Private visibility per brand',
      'Monitor global conversions, commissions, and payout requests',
    ],
  },
  {
    step: '02',
    icon: Building2,
    role: 'Company Admin Workspace',
    headline: 'Recruit partners and configure rules',
    points: [
      'Add affiliates directly (active immediately) or approve applications',
      'Assign unique promo codes, coupons, and plan-specific rates',
      'Copy Publishable & Secret API keys for JS SDK and S2S webhooks',
    ],
  },
  {
    step: '03',
    icon: Users,
    role: 'Affiliate & Influencer Portal',
    headline: 'Promote multiple brands from one login',
    points: [
      'Discover public companies and apply with your channel pitch',
      'Share company-specific referral URLs and promo codes',
      'Track plan price, discount, payable amount, and request Bank/UPI payouts',
    ],
  },
];

export default function WorkflowSection() {
  return (
    <section id="workflow" className="gp-bg-white-grid w-full border-b border-slate-200 py-20 lg:py-24">
      <div className="gp-section-container">
        <div data-reveal className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#04395e]">
            Three isolated portals
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#031d44] sm:text-4xl">
            One platform linking companies, affiliates, and platform governance.
          </h2>
          <p className="mt-3 text-base leading-7 text-slate-600">
            Every user role gets dedicated workflows, strict tenant isolation, and real-time visibility without mixing company data.
          </p>
        </div>

        <div data-stagger className="mt-12 grid gap-6 lg:grid-cols-3">
          {ROLES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-7 shadow-[0_8px_30px_rgba(3,29,68,0.04)] transition-transform duration-200 hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#031d44] text-white">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="font-mono text-2xl font-semibold text-slate-300">
                      {item.step}
                    </span>
                  </div>

                  <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-[#04395e]">
                    {item.role}
                  </p>
                  <h3 className="mt-1.5 text-xl font-semibold text-[#031d44]">
                    {item.headline}
                  </h3>

                  <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
                    {item.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#031d44]" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
