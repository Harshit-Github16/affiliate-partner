import { Building2, Check, ShieldCheck, Users } from 'lucide-react';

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
    <section id="workflow" className="gp-bg-white-grid w-full border-b border-[#3a4241]/80 py-20 lg:py-24">
      <div className="gp-section-container">
        <div data-reveal className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">
            Three Isolated Portals
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
            One platform linking companies, affiliates, and platform governance.
          </h2>
          <p className="mt-3 text-base leading-7 text-white/65">
            Every user role receives dedicated workflows, strict tenant isolation, and real-time attribution clarity without mixing company data.
          </p>
        </div>

        <div
          data-stagger
          className="mt-12 grid overflow-hidden rounded-2xl border border-[#3a4241] bg-[#273332]/65 shadow-[0_24px_60px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.05)] divide-y divide-[#3a4241] lg:grid-cols-3 lg:divide-x lg:divide-y-0"
        >
          {ROLES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="flex flex-col p-7 transition-colors duration-200 hover:bg-[#273332]"
              >
                <div className="flex items-center justify-between border-b border-[#3a4241] pb-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#3a4241] bg-[#3a4241] text-white">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="font-mono text-2xl font-semibold tracking-tight text-white/25">
                    {item.step}
                  </span>
                </div>

                <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55">
                  {item.role}
                </p>
                <h3 className="mt-2 text-xl font-semibold tracking-tight text-white">
                  {item.headline}
                </h3>

                <ul className="mt-6 space-y-3 text-sm text-white/75">
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#3a4241] bg-[#142423] text-white/80">
                        <Check className="h-3 w-3" />
                      </span>
                      <span className="leading-relaxed">{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
