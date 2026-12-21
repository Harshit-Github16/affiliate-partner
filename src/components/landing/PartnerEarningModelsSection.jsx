import Link from 'next/link';
import {
  ArrowRight,
  BadgeIndianRupee,
  Megaphone,
  RefreshCw,
  Users,
  Video,
} from 'lucide-react';
import { Button } from '@/components/ui';

const PARTNER_TYPES = [
  {
    icon: Video,
    title: 'Content creators',
    description: 'Turn product tutorials, reviews, newsletters, and educational content into trackable revenue.',
    channels: 'YouTube · Blogs · Newsletters',
    earningModels: ['Sale commission', 'Recurring renewals'],
  },
  {
    icon: Megaphone,
    title: 'Influencers',
    description: 'Share memorable promo codes with your audience and earn from verified purchases across brands.',
    channels: 'Instagram · LinkedIn · Communities',
    earningModels: ['Promo-code sales', 'Fixed campaign rewards'],
  },
  {
    icon: Users,
    title: 'Affiliate partners',
    description: 'Build performance campaigns using unique referral links, transparent attribution, and live reporting.',
    channels: 'SEO · Paid media · Comparison sites',
    earningModels: ['CPS percentage', 'Fixed acquisition fee'],
  },
];

const EARNING_MODELS = [
  {
    icon: BadgeIndianRupee,
    label: 'Percentage per sale',
    detail: 'Earn a defined share of each verified purchase.',
  },
  {
    icon: RefreshCw,
    label: 'Recurring commission',
    detail: 'Continue earning when referred subscriptions renew.',
  },
];

export default function PartnerEarningModelsSection() {
  return (
    <section id="partners" className="border-y border-slate-200 bg-[#ffffff] py-20 lg:py-24">
      <div className="gp-section-container">
        <div data-reveal className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">Built for every partner</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Your audience. Your channel. A clear earning model.
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Find relevant brands, understand the commission before you promote, and track every approved earning from one workspace.
            </p>
          </div>
          <Link href="/register">
            <Button variant="secondary" size="lg">
              Create partner account <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div data-stagger className="mt-10 grid gap-4 lg:grid-cols-3">
          {PARTNER_TYPES.map((partner, index) => {
            const Icon = partner.icon;
            return (
              <article key={partner.title} className="gp-interactive-card rounded-lg border border-slate-200 bg-[#fdfdfd] p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="flex items-center justify-between border-b border-slate-200 pb-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-md border border-brand-100 bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="font-mono text-3xl font-light tracking-tight text-brand-200">0{index + 1}</span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-slate-950">{partner.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{partner.description}</p>
                <p className="mt-5 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">{partner.channels}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {partner.earningModels.map((model) => (
                    <span key={model} className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                      {model}
                    </span>
                  ))}
                </div>
                <div className="gp-earning-example mt-6 border-t border-slate-200 pt-5">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">Illustrative earning model</p>
                  <p className="mt-2 text-2xl font-semibold tracking-tight text-brand-600">{index === 0 ? '20% per sale' : index === 1 ? '₹1,500 per conversion' : '10% on renewals'}</p>
                  <p className="mt-2 text-xs leading-5 text-slate-500">Actual rewards depend on each company’s approved program terms.</p>
                </div>
              </article>
            );
          })}
        </div>

        <div data-reveal className="mt-4 grid gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 md:grid-cols-2">
          {EARNING_MODELS.map((model) => {
            const Icon = model.icon;
            return (
              <div key={model.label} className="flex items-start gap-4 bg-[#fdfdfd] p-5">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">{model.label}</p>
                  <p className="mt-1 text-sm text-slate-500">{model.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
