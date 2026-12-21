'use client';

import Link from 'next/link';
import BrandLogo from '@/components/ui/BrandLogo';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { PARTNER_CATEGORIES } from '@/lib/constants';
import { useToast } from '@/components/providers/AppProviders';
import { Button, Card, Input, Select } from '@/components/ui';

const schema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  mobile: z.string().optional(),
  affiliateType: z.enum(['affiliate', 'influencer', 'creator']),
  category: z.string().min(2, 'Category is required'),
  website: z.string().optional(),
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .regex(/[A-Z]/, 'Include at least 1 uppercase letter')
    .regex(/[0-9]/, 'Include at least 1 number'),
});

export default function RegisterPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }, } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      mobile: '',
      affiliateType: 'affiliate',
      category: 'Finance & SaaS',
      website: '',
      password: '', }, });

  async function onSubmit(values) {
    try {
      const data = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: values, });
      queryClient.setQueryData(['auth', 'me'], data.user);
      toast('Account created! Welcome to GrowPartner.');
      router.replace('/affiliate/dashboard'); } catch (err) {
      toast(err.message, 'error'); } }

  return (
    <div className="w-full max-w-lg space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <BrandLogo />
          </Link>
          <h1 className="mt-4 text-xl font-semibold text-slate-950">Affiliate &amp; Influencer Registration</h1>
          <p className="mt-1 text-xs text-slate-500">
            Create your account directly and start exploring partner brands right away.
          </p>
        </div>

        <Card className="rounded-lg border-slate-200 bg-[#fdfdfd] p-6 shadow-[0_24px_70px_rgba(15,23,42,0.10)]">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                placeholder="Rahul Sharma"
                error={errors.name?.message}
                {...register('name')}
              />
              <Input
                label="Email Address"
                type="email"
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

            <Input
              label="Password"
              type="password"
              placeholder="Min 8 chars, 1 uppercase, 1 number"
              error={errors.password?.message}
              {...register('password')}
            />

            <Button type="submit" loading={isSubmitting} className="w-full">
              Create Affiliate Account
            </Button>
          </form>
        </Card>

        <p className="text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-brand-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
  );
}
