'use client';

import { useState } from 'react';
import Link from 'next/link';
import BrandLogo from '@/components/ui/BrandLogo';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Check, Shield } from 'lucide-react';
import { apiRequest, notifyAuthChanged } from '@/lib/api-client';
import { getRoleDashboardPath } from '@/lib/permissions';
import { useToast } from '@/components/providers/AppProviders';
import { Button, Input } from '@/components/ui';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  totpCode: z.string().optional(),
});

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [mfaRequired, setMfaRequired] = useState(false);
  const [quickLoading, setQuickLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', totpCode: '' },
  });

  async function onSubmit(values) {
    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: values,
      });

      if (data.mfaRequired) {
        setMfaRequired(true);
        toast('Enter your 6-digit authenticator code to continue');
        return;
      }

      queryClient.clear();
      queryClient.setQueryData(['auth', 'me'], data.user);
      notifyAuthChanged();
      toast('Signed in successfully');
      router.replace(getRoleDashboardPath(data.user.role));
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function handleDemoSuperAdminLogin() {
    setValue('email', 'admin@gmail.com');
    setValue('password', '12345678');
    setQuickLoading(true);
    try {
      await onSubmit({ email: 'admin@gmail.com', password: '12345678', totpCode: '' });
    } finally {
      setQuickLoading(false);
    }
  }

  return (
    <div className="gp-login-layout grid w-full max-w-[1050px] overflow-hidden rounded-2xl border border-[#dce5d8] bg-white shadow-[0_24px_80px_rgba(30,56,37,.09)] lg:grid-cols-2">
      <aside className="gp-login-story relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-[#e8f0e2] p-12 lg:flex">
        <Link href="/" className="relative z-10 w-fit"><BrandLogo /></Link>
        <div className="relative z-10 max-w-sm"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">Your partner workspace</p><h2 className="mt-5 text-5xl font-semibold leading-[1.08] tracking-[-0.05em] text-[#16241f]">Good things grow together.</h2><p className="mt-5 text-sm leading-7 text-[#607063]">A clearer way to manage your partnerships, see your progress and grow what matters.</p><div className="mt-10 space-y-3">{['Partnerships in one place', 'A clear view of your performance', 'Built for teams and creators'].map((item) => <div key={item} className="flex items-center gap-3 text-sm text-[#405346]"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-white"><Check className="h-3.5 w-3.5 text-[#668c4b]" /></span>{item}</div>)}</div></div>
        <p className="relative z-10 text-xs text-[#7a8d7c]">GrowPartner · Better partnerships, together.</p>
      </aside>
      <div className="flex items-center px-6 py-10 sm:px-12 lg:px-16">
       <div className="w-full">
        <Link href="/" className="mb-10 inline-flex lg:hidden"><BrandLogo /></Link>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">Welcome back</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-[#16241f]">Sign in to GrowPartner</h1>
        <p className="mb-8 mt-2 text-sm leading-6 text-[#758278]">Enter your details to continue to your workspace.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            error={errors.email?.message}
            {...register('email')}
          />

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-[#405346]">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-[#496a3f] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              error={errors.password?.message}
              {...register('password')}
            />
          </div>

          {mfaRequired && (
            <Input
              label="Authenticator Code (MFA)"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="123456"
              error={errors.totpCode?.message}
              {...register('totpCode')}
            />
          )}

          <Button
            type="submit"
            variant="primary"
            loading={isSubmitting}
            className="mt-2 w-full py-2.5"
          >
            Sign in <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <div className="mt-7 border-t border-[#e3eae0] pt-5">
          <p className="mb-2.5 text-xs font-medium text-[#7a897c]">
            Quick Demo Login
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={quickLoading}
            onClick={handleDemoSuperAdminLogin}
            className="w-full py-2 text-xs font-medium"
          >
            <Shield className="h-3.5 w-3.5" />
            Admin Login
          </Button>
        </div>
      <p className="mt-8 text-center text-xs text-[#758278]">
        New affiliate or creator?{' '}
        <Link href="/register" className="font-semibold text-[#36553a] hover:underline">
          Create partner account
        </Link>
      </p>
       </div>
      </div>
    </div>
  );
}
