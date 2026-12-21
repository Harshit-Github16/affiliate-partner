'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Mail, MessageSquare, Send, ShieldCheck } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { Button, Input, Select } from '@/components/ui';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email is required'),
  companyName: z.string().optional(),
  inquiryType: z.enum([
    'company_onboarding',
    'affiliate_support',
    'influencer_partnership',
    'general',
  ]),
  message: z.string().min(10, 'Please write at least 10 characters'),
});

const CONTACT_CHANNELS = [
  {
    icon: Mail,
    label: 'Direct Email',
    value: 'partners@growpartner.com',
  },
  {
    icon: MessageSquare,
    label: 'Brand Onboarding',
    value: 'Dedicated setup for SaaS & FinTech teams',
  },
  {
    icon: ShieldCheck,
    label: 'Review Routing',
    value: 'Stored securely for Super Admin review',
  },
];

export default function ContactSection() {
  const { toast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      companyName: '',
      inquiryType: 'company_onboarding',
      message: '',
    },
  });

  async function onSubmit(values) {
    try {
      await apiRequest('/api/public/contact', { method: 'POST', body: values });
      toast('Inquiry sent! We will get back to you shortly.');
      reset();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return (
    <section id="contact" className="gp-bg-white-grid w-full py-20 lg:py-24">
      <div className="gp-section-container">
        <div
          data-reveal
          className="grid overflow-hidden rounded-2xl border border-[#3a4241] bg-[#273332] shadow-[0_24px_64px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.05)] lg:grid-cols-12"
        >
          <div className="flex flex-col justify-between border-b border-[#3a4241] p-8 sm:p-10 lg:col-span-5 lg:border-b-0 lg:border-r lg:p-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/55">
                Contact Us
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                Ready to launch your partner program?
              </h2>
              <p className="mt-3.5 text-sm leading-7 text-white/68 sm:text-base">
                Whether you&apos;re onboarding a brand or joining as an affiliate creator, message our team directly.
              </p>
            </div>

            <div className="mt-10 divide-y divide-[#3a4241] border-t border-[#3a4241]">
              {CONTACT_CHANNELS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-start gap-3.5 py-4 first:pt-5 last:pb-0">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-white/65" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-white/45">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-white/90">{item.value}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-[#142423]/45 p-8 sm:p-10 lg:col-span-7 lg:p-12">
            <div className="mb-6 flex items-center justify-between border-b border-[#3a4241] pb-4">
              <h3 className="text-lg font-semibold text-white">Send us a message</h3>
              <span className="text-xs text-white/50">Under 24h response</span>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  dark
                  label="Your Name"
                  placeholder="Vikram Mehta"
                  className="!bg-[#142423]"
                  error={errors.name?.message}
                  {...register('name')}
                />
                <Input
                  dark
                  label="Work or Personal Email"
                  type="email"
                  placeholder="you@company.com"
                  className="!bg-[#142423]"
                  error={errors.email?.message}
                  {...register('email')}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  dark
                  label="Company / Channel Name (optional)"
                  placeholder="Acme SaaS or YouTube Channel"
                  className="!bg-[#142423]"
                  error={errors.companyName?.message}
                  {...register('companyName')}
                />
                <Select
                  dark
                  label="Inquiry Type"
                  className="!bg-[#142423]"
                  error={errors.inquiryType?.message}
                  {...register('inquiryType')}
                >
                  <option value="company_onboarding" className="bg-[#142423] text-white">
                    Company Onboarding
                  </option>
                  <option value="influencer_partnership" className="bg-[#142423] text-white">
                    Influencer Partnership
                  </option>
                  <option value="affiliate_support" className="bg-[#142423] text-white">
                    Affiliate Support
                  </option>
                  <option value="general" className="bg-[#142423] text-white">
                    General Question
                  </option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-white/80">Message</label>
                <textarea
                  rows={4}
                  placeholder="Tell us about your website, expected partner volume, or question..."
                  className="w-full rounded-xl border border-[#3a4241] bg-[#142423] px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-white/45 focus:outline-none focus:ring-2 focus:ring-white/10"
                  {...register('message')}
                />
                {errors.message && (
                  <p className="text-xs text-red-300">{errors.message.message}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                {isSubmitSuccessful ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                    <CheckCircle2 className="h-4 w-4" /> Message submitted successfully!
                  </span>
                ) : (
                  <span className="text-xs text-white/50">All inquiries are encrypted in transit</span>
                )}
                <Button type="submit" variant="contrast" loading={isSubmitting} size="lg">
                  Send Message <Send className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
