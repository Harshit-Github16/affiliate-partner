'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Building2, CheckCircle2, ShieldCheck, Users } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { COMPANY_CATEGORIES } from '@/lib/constants';
import { useToast } from '@/components/providers/AppProviders';
import { Button, Input, Modal, Select } from '@/components/ui';

const schema = z.object({
  companyName: z.string().min(2, 'Company name is required'),
  website: z.string().url('Enter a valid website URL'),
  businessEmail: z.string().email('Enter a valid business email'),
  contactPerson: z.string().min(2, 'Contact person is required'),
  mobile: z.string().min(7, 'Enter a valid mobile number'),
  category: z.string().min(2, 'Business category is required'),
  expectedPartners: z.string().optional(),
  message: z.string().optional(),
});

const BENEFITS = [
  { icon: Users, text: 'Recruit creators and affiliates from one workspace' },
  { icon: ShieldCheck, text: 'Verified conversion tracking and controlled approvals' },
  { icon: CheckCircle2, text: 'Transparent commissions, payouts, and audit trail' },
];

export default function CompanyOnboardingSection() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      companyName: '',
      website: 'https://',
      businessEmail: '',
      contactPerson: '',
      mobile: '',
      category: 'SaaS',
      expectedPartners: '',
      message: '',
    },
  });

  function openForm() {
    setSubmitted(false);
    setOpen(true);
  }

  async function onSubmit(values) {
    try {
      await apiRequest('/api/public/company-registration', { method: 'POST', body: values });
      setSubmitted(true);
      reset();
      toast('Company registration request submitted');
    } catch (error) {
      toast(error.message, 'error');
    }
  }

  return (
    <section id="for-companies" className="gp-bg-mist w-full border-b border-slate-200 py-20 lg:py-24">
      <div className="gp-section-container">
        <div data-reveal className="gp-company-panel overflow-hidden rounded-2xl border border-slate-200/90 bg-white text-[#031d44] shadow-[0_18px_50px_rgba(3,29,68,0.08)]">
          <div className="grid gap-10 px-6 py-10 sm:px-10 lg:grid-cols-[1.2fr_0.8fr] lg:px-14 lg:py-14">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
                <Building2 className="h-4 w-4" /> For companies
              </div>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                Launch a partner program without building the infrastructure from scratch.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
                Tell us about your company. The Super Admin team will review your request and help provision a secure company workspace.
              </p>
              <Button
                variant="primary"
                size="lg"
                onClick={openForm}
                className="mt-7"
              >
                Request company registration <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div data-stagger className="space-y-3 lg:self-center">
              {BENEFITS.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div key={benefit.text} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-brand-50 px-4 py-3.5">
                    <Icon className="h-4 w-4 shrink-0 text-brand-600" />
                    <span className="text-sm font-medium text-[#031d44]">{benefit.text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Request company registration"
        description="Share your business details. Our team will review the request and contact you."
        size="lg"
      >
        {submitted ? (
          <div className="py-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-950">Request received</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Your request is now available to the Super Admin team. We will contact you after review.
            </p>
            <Button className="mt-6" onClick={() => setOpen(false)}>Done</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Company name" error={errors.companyName?.message} {...register('companyName')} />
              <Input label="Company website" error={errors.website?.message} {...register('website')} />
              <Input label="Contact person" error={errors.contactPerson?.message} {...register('contactPerson')} />
              <Input label="Business email" type="email" error={errors.businessEmail?.message} {...register('businessEmail')} />
              <Input label="Mobile number" error={errors.mobile?.message} {...register('mobile')} />
              <Select label="Business category" error={errors.category?.message} {...register('category')}>
                {COMPANY_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </Select>
              <Select label="Expected partners" error={errors.expectedPartners?.message} {...register('expectedPartners')}>
                <option value="">Select an estimate</option>
                <option value="1-25">1–25</option>
                <option value="26-100">26–100</option>
                <option value="101-500">101–500</option>
                <option value="500+">500+</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700">Anything else we should know?</label>
              <textarea
                rows={4}
                placeholder="Tell us about your product, audience, or launch timeline..."
                className="w-full rounded-xl border border-slate-200 bg-[#fdfdfd] px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-600 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
                {...register('message')}
              />
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" loading={isSubmitting}>Submit request</Button>
            </div>
          </form>
        )}
      </Modal>
    </section>
  );
}
