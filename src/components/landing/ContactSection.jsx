'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Mail, MessageSquare, Send, ShieldCheck } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { Button, Card, Input, Select } from '@/components/ui';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email is required'),
  companyName: z.string().optional(),
  inquiryType: z.enum([ 'company_onboarding', 'affiliate_support', 'influencer_partnership', 'general',
  ]),
  message: z.string().min(10, 'Please write at least 10 characters'),
});

export default function ContactSection() {
  const { toast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isSubmitSuccessful }, } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      companyName: '',
      inquiryType: 'company_onboarding',
      message: '', }, });

  async function onSubmit(values) {
    try {
      await apiRequest('/api/public/contact', { method: 'POST', body: values });
      toast('Inquiry sent! We will get back to you shortly.');
      reset(); } catch (err) {
      toast(err.message, 'error'); } }

  return (
    <section id="contact" className="w-full bg-[#fdfdfd] py-20 lg:py-24">
      <div className="grid w-full gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:px-12">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-sm font-semibold text-brand-700">Contact Us</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Ready to launch your partner program?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Whether you&apos;re a company looking to onboard your brand or a creator with
              questions about partnerships and payouts, reach our team directly.
            </p>
          </div>

          <div className="space-y-4 border-t border-slate-200 pt-6 text-sm text-slate-700">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                <Mail className="h-4 w-4" />
              </div>
              <span>partners@growpartner.com</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                <MessageSquare className="h-4 w-4" />
              </div>
              <span>Dedicated onboarding for SaaS &amp; FinTech brands</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <span>Inquiries saved securely &amp; routed to Super Admin</span>
            </div>
          </div>
        </div>

        <Card className="p-7 shadow-sm lg:col-span-7">
          <h3 className="mb-5 text-lg font-semibold text-slate-900">Send us a message</h3>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Your Name"
                placeholder="Vikram Mehta"
                error={errors.name?.message}
                {...register('name')}
              />
              <Input
                label="Work or Personal Email"
                type="email"
                placeholder="you@company.com"
                error={errors.email?.message}
                {...register('email')}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Company / Channel Name (optional)"
                placeholder="Acme SaaS or YouTube Channel"
                error={errors.companyName?.message}
                {...register('companyName')}
              />
              <Select
                label="Inquiry Type"
                error={errors.inquiryType?.message}
                {...register('inquiryType')}
              >
                <option value="company_onboarding">Company Onboarding</option>
                <option value="influencer_partnership">Influencer Partnership</option>
                <option value="affiliate_support">Affiliate Support</option>
                <option value="general">General Question</option>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700">Message</label>
              <textarea
                rows={4}
                placeholder="Tell us about your website, expected partner volume, or question..."
                className="w-full rounded-xl border border-slate-200 bg-[#fdfdfd] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-700/10"
                {...register('message')}
              />
              {errors.message && (
                <p className="text-xs text-red-600">{errors.message.message}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {isSubmitSuccessful ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700">
                  <CheckCircle2 className="h-4 w-4" /> Message submitted successfully!
                </span>
              ) : (
                <span className="text-xs text-slate-500">Typical response time: under 24 hours</span>
              )}
              <Button type="submit" loading={isSubmitting} size="lg">
                Send Message <Send className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </section>
  );
}
