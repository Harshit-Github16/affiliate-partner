'use client';

import Link from 'next/link';
import { useState } from 'react';
import BrandLogo from '@/components/ui/BrandLogo';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { PARTNER_CATEGORIES } from '@/lib/constants';
import { useToast } from '@/components/providers/AppProviders';
import { Button, Input, Select } from '@/components/ui';

const schema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  mobile: z.string().optional(),
  affiliateType: z.enum(['affiliate', 'influencer', 'creator']),
  category: z.string().min(2, 'Category is required'),
  website: z.string().optional(),

});

export default function RegisterPage() {
  const [verificationEmail, setVerificationEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [emailDelivery, setEmailDelivery] = useState('');
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      mobile: '',
      affiliateType: 'affiliate',
      category: 'Finance & SaaS',
      website: '',
    },
  });

  async function onSubmit(values) {
    try {
      const result = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: values,
      });
      setVerificationEmail(values.email);
      setEmailDelivery(result.emailDelivery);
      toast(result.emailDelivery === 'unavailable' ? 'Email delivery is unavailable. Please request another code later.' : 'Check your email to verify your account.');
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function resendVerification() {
    setResending(true);
    try { await apiRequest('/api/auth/resend-verification', { method: 'POST', body: { email: verificationEmail } }); toast('If verification is needed, instructions will be sent.'); }
    catch (err) { toast(err.message, 'error'); }
    finally { setResending(false); }
  }


  return (
    <div className="grid w-full max-w-[1100px] overflow-hidden rounded-xl border border-[#dce5d8] bg-white shadow-[0_24px_80px_rgba(30,56,37,.09)] lg:grid-cols-[0.85fr_1.15fr]">
      <aside className="gp-login-story relative hidden flex-col justify-between overflow-hidden bg-[#e8f0e2] p-12 lg:flex">
        <Link href="/" className="relative z-10 w-fit"><BrandLogo /></Link>
        <div className="relative z-10 py-14">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]"><Sparkles className="h-4 w-4" /> For partners &amp; creators</span>
          <h2 className="mt-6 max-w-sm text-5xl font-semibold leading-[1.08] tracking-[-0.05em] text-[#16241f]">Great partnerships start here.</h2>
          <p className="mt-5 max-w-sm text-sm leading-7 text-[#607063]">Find brands that fit your audience and keep track of the growth you create, all in one place.</p>
          <div className="mt-10 space-y-4">
            {['Discover partner programs', 'Share your unique referral links', 'Follow your referrals and earnings'].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-[#405346]"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white"><Check className="h-3.5 w-3.5 text-[#668c4b]" /></span>{item}</div>
            ))}
          </div>
        </div>
        <p className="relative z-10 text-xs text-[#7a8d7c]">GrowPartner · Better partnerships, together.</p>
      </aside>

      <div className="px-6 py-9 sm:px-10 sm:py-12 lg:px-14">
        <Link href="/" className="mb-8 inline-flex lg:hidden"><BrandLogo /></Link>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">Join GrowPartner</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-[#16241f] sm:text-4xl">Create your partner account</h1>
        <p className="mt-3 text-sm leading-6 text-[#758278]">For affiliates, influencers and creators ready to grow with brands.</p>

        {verificationEmail ? <div className="mt-8 rounded-lg border border-[#dce8d8] bg-[#f4f8f1] p-5"><h2 className="font-semibold text-[#263c2c]">Check your email</h2><p className="mt-2 text-sm leading-6 text-[#526756]">{emailDelivery === 'unavailable' ? 'Email delivery is currently unavailable. Please try resending later or contact support.' : `We sent a setup link and code to ${verificationEmail}. Open the link and enter both your password and code.`}</p><Button type="button" variant="secondary" loading={resending} onClick={resendVerification} className="mt-4">Resend setup email</Button></div> : <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              autoComplete="name"
              placeholder="Rahul Sharma"
              error={errors.name?.message}
              {...register('name')}
            />
            <Input
              label="Email Address"
              type="email"
              autoComplete="email"
              placeholder="rahul@creator.in"
              error={errors.email?.message}
              {...register('email')}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Partner Type"
              error={errors.affiliateType?.message}
              {...register('affiliateType')}
            >
              <option value="affiliate">Affiliate Marketer</option>
              <option value="influencer">Influencer</option>
              <option value="creator">Content Creator</option>
            </Select>
            <Select
              label="Primary Category"
              error={errors.category?.message}
              {...register('category')}
            >
              {PARTNER_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Mobile Number"
              type="tel"
              autoComplete="tel"
              placeholder="+91 9876543210"
              error={errors.mobile?.message}
              {...register('mobile')}
            />
            <Input
              label="Website / Channel URL"
              placeholder="https://youtube.com/@channel"
              error={errors.website?.message}
              {...register('website')}
            />
          </div>

          <Button type="submit" variant="primary" loading={isSubmitting} className="w-full py-3">
            Create partner account <ArrowRight className="h-4 w-4" />
          </Button>
        </form>}
        <p className="mt-7 border-t border-[#e3eae0] pt-6 text-center text-sm text-[#758278]">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-[#36553a] hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
