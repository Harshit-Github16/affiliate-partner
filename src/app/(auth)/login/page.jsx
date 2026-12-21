'use client';

import { useState } from 'react';
import Link from 'next/link';
import BrandLogo from '@/components/ui/BrandLogo';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import { Shield } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { getRoleDashboardPath } from '@/lib/permissions';
import { useToast } from '@/components/providers/AppProviders';
import { Button, Card, Input } from '@/components/ui';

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

      queryClient.setQueryData(['auth', 'me'], data.user);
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
    <div className="w-full max-w-[390px] space-y-5">
      <div className="text-center">
        <Link href="/" className="inline-flex items-center gap-2">
          <BrandLogo />
        </Link>
      </div>

      <Card className="rounded-lg border-slate-200 bg-[#fdfdfd] p-7 shadow-[0_24px_70px_rgba(15,23,42,0.10)]">
        <h1 className="mb-5 text-lg font-semibold tracking-tight text-slate-950">
          Sign in to your workspace
        </h1>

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
              <label className="block text-xs font-medium text-slate-700">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-brand-600 hover:text-brand-700 hover:underline"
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
            loading={isSubmitting}
            className="w-full py-2.5"
          >
            Sign in
          </Button>
        </form>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <p className="mb-2.5 text-xs font-medium text-slate-500">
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
            <Shield className="h-3.5 w-3.5 text-brand-600" />
            Admin Login
          </Button>
        </div>
      </Card>
    </div>
  );
}
