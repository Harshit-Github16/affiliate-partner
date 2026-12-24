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
import CompanyPaymentTerms from '@/components/CompanyPaymentTerms';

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
  { icon: Users, title: 'Bring your network together', text: 'Manage your partners from one workspace.' },
  { icon: ShieldCheck, title: 'Build the right relationships', text: 'Review applications and manage your program.' },
  { icon: CheckCircle2, title: 'See the impact', text: 'Follow referrals and commission records.' },
];

export default function CompanyOnboardingSection() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [verification, setVerification] = useState(null);
  const [otp, setOtp] = useState('');
  const [verifying, setVerifying] = useState(false);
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
    setVerification(null);
    setOtp('');
    setOpen(true);
  }

  async function onSubmit(values) {
    try {
      const result = await apiRequest('/api/public/company-registration', { method: 'POST', body: values });
      setVerification({ requestId: result.requestId, email: values.businessEmail, delivery: result.emailDelivery });
      toast(result.emailDelivery === 'unavailable' ? 'Email delivery is unavailable. Please try again later.' : 'Enter the verification code sent to your email.');
    } catch (error) {
      toast(error.message, 'error');
    }
  }

  async function verifyRequest(event) {
    event.preventDefault();
    setVerifying(true);
    try {
      await apiRequest('/api/public/company-registration/verify', { method: 'POST', body: { requestId: verification.requestId, otp } });
      setSubmitted(true); setVerification(null); reset();
      toast('Email verified and company request submitted');
    } catch (error) { toast(error.message, 'error'); }
    finally { setVerifying(false); }
  }

  return (
    <section id="for-companies" className="w-full bg-[#f7f8f4] py-20 text-[#16241f] sm:py-28">
      <div className="gp-section-container mx-auto max-w-[1440px]">
        <div
          data-reveal
          className="overflow-hidden rounded-lg border border-[#d9e2d5] bg-white text-[#16241f] shadow-[0_18px_60px_rgba(38,61,40,0.05)]"
        >
          <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
            <div className="px-6 py-10 sm:px-10 sm:py-14 lg:px-16 lg:py-20">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#dce8d8] bg-[#f6f9f3] px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#668c4b]">
                <Building2 className="h-3.5 w-3.5" /> For companies
              </div>
              <h2 className="mt-7 max-w-xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] text-[#16241f] sm:text-5xl">
                Build a program that grows with you.
              </h2>
              <p className="mt-6 max-w-lg text-base leading-7 text-[#66746a]">
                Bring your brand and partners together. Tell us about your company and our team will help you get started.
              </p>
              <button type="button" onClick={openForm} className="gp-landing-cta mt-9">
                <span>Request company registration</span>
                <span className="gp-landing-cta-icon" aria-hidden="true"><ArrowRight className="h-4 w-4" /></span>
              </button>
            </div>

            <div data-stagger className="border-t border-[#e2eae0] bg-[#f3f7f0] px-6 py-10 sm:px-10 sm:py-14 lg:border-l lg:border-t-0 lg:px-14 lg:py-20">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78906d]">A better way to partner</p>
              <div className="mt-5 divide-y divide-[#d9e5d5]">
              {BENEFITS.map((benefit, index) => {
                const Icon = benefit.icon;
                return (
                  <div
                    key={benefit.title}
                    className="flex items-start gap-4 py-6"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#dce8d8] bg-white text-[#64845c]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1"><h3 className="text-base font-semibold tracking-[-0.02em] text-[#243a2a]">{benefit.title}</h3><p className="mt-1 text-sm leading-6 text-[#6d7e70]">{benefit.text}</p></div>
                    <span className="pt-1 font-mono text-xs text-[#91a58d]">0{index + 1}</span>
                  </div>
                );
              })}
              </div>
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
        ) : verification ? (
          <form onSubmit={verifyRequest} className="space-y-4">
            <p className="text-sm text-white/70">{verification.delivery === 'unavailable' ? 'Email delivery is unavailable. Go back and try again later.' : `Enter the six-digit code sent to ${verification.email}. The code expires in 10 minutes.`}</p>
            <Input label="Verification code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={otp} onChange={(event) => setOtp(event.target.value)} />
            <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => { setVerification(null); setOtp(''); }}>Back</Button><Button type="submit" variant="contrast" loading={verifying}>Verify and submit</Button></div>
          </form>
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
            <CompanyPaymentTerms />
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
