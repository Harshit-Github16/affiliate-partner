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
  { icon: Users, text: 'Bring your partners together in one workspace' },
  { icon: ShieldCheck, text: 'Review applications and manage your program' },
  { icon: CheckCircle2, text: 'Keep track of referrals and commissions' },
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
    <section id="for-companies" className="w-full bg-[#f7f8f4] py-20 text-[#16241f] lg:py-24">
      <div className="gp-section-container mx-auto max-w-[1440px]">
        <div
          data-reveal
          className="overflow-hidden rounded-md border border-[#ced8cb] bg-white text-[#16241f]"
        >
          <div className="grid gap-10 px-6 py-10 sm:px-10 lg:grid-cols-[1.2fr_0.8fr] lg:px-14 lg:py-14">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#668c4b]">
                <Building2 className="h-3.5 w-3.5" /> For Companies
              </div>
              <h2 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-[#16241f] sm:text-4xl">
                Ready to build your partner program?
              </h2>
              <p className="mt-4 max-w-xl text-base leading-7 text-[#66746a]">
                Tell us about your company and our team will review your request and help you get started.
              </p>
              <button type="button" onClick={openForm} className="gp-landing-cta mt-8">
                <span>Request company registration</span>
                <span className="gp-landing-cta-icon" aria-hidden="true"><ArrowRight className="h-4 w-4" /></span>
              </button>
            </div>

            <div data-stagger className="space-y-3 lg:self-center">
              {BENEFITS.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div
                    key={benefit.text}
                    className="flex items-center gap-3.5 rounded-md border border-[#dce3d9] bg-[#fafbf8] px-4 py-4"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#e9eee4] text-[#496252]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-medium text-[#16241f]">{benefit.text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <Modal
        dark
        open={open}
        onClose={() => setOpen(false)}
        title="Request company registration"
        description="Share your business details. Our Super Admin team will review the request and contact you."
        size="lg"
      >
        {submitted ? (
          <div className="py-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#3a4241] bg-[#273332] text-white">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-white">Request received</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-white/65">
              Your request is now available in the Super Admin Company Requests queue. We will contact you after review.
            </p>
            <Button variant="contrast" className="mt-6" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input dark label="Company name" error={errors.companyName?.message} {...register('companyName')} />
              <Input dark label="Company website" error={errors.website?.message} {...register('website')} />
              <Input dark label="Contact person" error={errors.contactPerson?.message} {...register('contactPerson')} />
              <Input dark label="Business email" type="email" error={errors.businessEmail?.message} {...register('businessEmail')} />
              <Input dark label="Mobile number" error={errors.mobile?.message} {...register('mobile')} />
              <Select dark label="Business category" error={errors.category?.message} {...register('category')}>
                {COMPANY_CATEGORIES.map((category) => (
                  <option key={category} value={category} className="bg-[#273332] text-white">
                    {category}
                  </option>
                ))}
              </Select>
              <Select dark label="Expected partners" error={errors.expectedPartners?.message} {...register('expectedPartners')}>
                <option value="" className="bg-[#273332] text-white">Select an estimate</option>
                <option value="1-25" className="bg-[#273332] text-white">1–25</option>
                <option value="26-100" className="bg-[#273332] text-white">26–100</option>
                <option value="101-500" className="bg-[#273332] text-white">101–500</option>
                <option value="500+" className="bg-[#273332] text-white">500+</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-white/80">Anything else we should know?</label>
              <textarea
                rows={4}
                placeholder="Tell us about your product, audience, or launch timeline..."
                className="w-full rounded-xl border border-[#3a4241] bg-[#273332] px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-white/40 focus:border-white/45 focus:ring-2 focus:ring-white/10"
                {...register('message')}
              />
            </div>
            <div className="flex justify-end gap-2.5 border-t border-[#3a4241] pt-4">
              <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
              <Button variant="contrast" type="submit" loading={isSubmitting}>Submit request</Button>
            </div>
          </form>
        )}
      </Modal>
    </section>
  );
}
