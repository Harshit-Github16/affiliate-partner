'use client';

import { Quote } from 'lucide-react';
import { Card } from '@/components/ui';

const TESTIMONIALS = [
  {
    quote: 'Moving our creator program to GrowPartner eliminated manual spreadsheet payouts. Our S2S webhooks reconcile purchases, renewals, and refunds automatically.',
    author: 'Vikram Mehta',
    role: 'Growth Lead, NiftyTrader',
    initials: 'VM', },
  {
    quote: 'Having one GrowPartner account with separate promo codes for each fintech brand makes tracking my YouTube and newsletter conversions effortless.',
    author: 'Rahul Sharma',
    role: 'Finance Creator & Partner',
    initials: 'RS', },
  {
    quote: 'The direct influencer invite flow let us onboard 40+ creators in one week without compromising security or sharing raw credentials.',
    author: 'Ananya Rao',
    role: 'Head of Partnerships, StockeZee',
    initials: 'AR', },
];

export default function TestimonialsSection() {
  return (
    <section className="w-full border-b border-slate-200/80 bg-[#fdfdfd] py-20 lg:py-24">
      <div className="gp-section-container">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-brand-700">Testimonials</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Trusted by brands and creators alike
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <Card key={t.author} className="flex flex-col justify-between p-6 space-y-5">
              <div className="space-y-3">
                <Quote className="h-5 w-5 text-brand-700" />
                <p className="text-sm leading-relaxed text-slate-700">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <div className="flex items-center gap-3 border-t border-slate-100 pt-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                  {t.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{t.author}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
