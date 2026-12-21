'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, KeyRound, MailCheck, ShieldCheck } from 'lucide-react';
import BrandLogo from '@/components/ui/BrandLogo';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { Button, Input } from '@/components/ui';

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiRequest('/api/auth/forgot-password', {
        method: 'POST',
        body: { email },
      });
      setResult(data);
      toast('Reset instructions sent if account exists');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid w-full max-w-[1050px] overflow-hidden rounded-xl border border-[#dce5d8] bg-white shadow-[0_24px_80px_rgba(30,56,37,.09)] lg:grid-cols-2">
      <aside className="gp-login-story relative hidden min-h-[560px] flex-col justify-between overflow-hidden bg-[#e8f0e2] p-12 lg:flex">
        <Link href="/" className="relative z-10 w-fit"><BrandLogo /></Link>
        <div className="relative z-10 max-w-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">Your partner workspace</p>
          <h2 className="mt-5 text-5xl font-semibold leading-[1.08] tracking-[-0.05em] text-[#16241f]">Let's get you back to growing.</h2>
          <p className="mt-5 text-sm leading-7 text-[#607063]">Reset your password and return to your partnerships, progress and opportunities.</p>
          <div className="mt-9 flex items-center gap-3 text-sm text-[#405346]"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white"><ShieldCheck className="h-4 w-4 text-[#668c4b]" /></span> A simple way back to your account</div>
        </div>
        <p className="relative z-10 text-xs text-[#7a8d7c]">GrowPartner · Better partnerships, together.</p>
      </aside>

      <div className="flex items-center px-6 py-10 sm:px-12 lg:px-16">
        <div className="w-full">
          <Link href="/" className="mb-10 inline-flex lg:hidden"><BrandLogo /></Link>
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg border border-[#dce8d8] bg-[#f0f6ed] text-[#527647]">
            {result ? <MailCheck className="h-5 w-5" /> : <KeyRound className="h-5 w-5" />}
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">Account recovery</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-[#16241f]">{result ? 'Check your email' : 'Reset your password'}</h1>
          <p className="mt-3 text-sm leading-6 text-[#758278]">
            {result ? <>If an account exists for <strong className="font-semibold text-[#405346]">{email}</strong>, we’ll send password reset instructions.</> : 'Enter the email address associated with your account and we’ll send you reset instructions.'}
          </p>

      {result ? (
        <div className="mt-8 space-y-4">
          {result.devResetToken && (
            <Link
              href={`/reset-password?token=${result.devResetToken}`}
              className="block rounded-lg border border-[#dce8d8] bg-[#f4f8f2] p-4 text-sm font-medium text-[#36553a] underline"
            >
              Dev Preview: Open Reset Password Page
            </Link>
          )}
          <Link href="/login" className="inline-flex items-center gap-2 text-sm font-semibold text-[#496a3f] hover:underline"><ArrowLeft className="h-4 w-4" /> Back to sign in</Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-8 space-y-5">
          <Input
            label="Email Address"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
          />
          <Button type="submit" variant="primary" loading={loading} className="w-full py-3">
            Send reset link <ArrowRight className="h-4 w-4" />
          </Button>
          <div className="border-t border-[#e3eae0] pt-5 text-center"><Link href="/login" className="inline-flex items-center gap-2 text-sm font-semibold text-[#496a3f] hover:underline"><ArrowLeft className="h-4 w-4" /> Back to sign in</Link></div>
        </form>
      )}
        </div>
      </div>
    </div>
  );
}
