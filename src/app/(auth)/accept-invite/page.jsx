'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { Button, Input } from '@/components/ui';
import BrandLogo from '@/components/ui/BrandLogo';
import { ArrowRight, Check, Mail, ShieldCheck } from 'lucide-react';

function AcceptInviteForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const token = params.get('token') || '';
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await apiRequest('/api/auth/accept-invite', {
        method: 'POST',
        body: { token, password, otp, ...(name ? { name } : {}) },
      });
      toast('Account verified. You can sign in.');
      router.replace('/login');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="gp-login-layout grid w-full max-w-[1050px] overflow-hidden rounded-2xl border border-[#dce5d8] bg-white shadow-[0_24px_80px_rgba(30,56,37,.09)] lg:grid-cols-2">
      <aside className="gp-login-story relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-[#e8f0e2] p-12 lg:flex">
        <Link href="/" className="relative z-10 w-fit" aria-label="GrowPartner home"><BrandLogo /></Link>
        <div className="relative z-10 max-w-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">Your invitation awaits</p>
          <h2 className="mt-5 text-5xl font-semibold leading-[1.08] tracking-[-0.05em] text-[#16241f]">Let’s grow<br />together.</h2>
          <p className="mt-5 text-sm leading-7 text-[#607063]">Your next partnership starts here. Set up your account to get started with GrowPartner.</p>
          <div className="mt-10 space-y-3">
            {['Create your own password', 'Verify with your invitation code', 'Access your workspace'].map((item) => <div key={item} className="flex items-center gap-3 text-sm text-[#405346]"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-white"><Check className="h-3.5 w-3.5 text-[#668c4b]" /></span>{item}</div>)}
          </div>
        </div>
        <p className="relative z-10 text-xs text-[#7a8d7c]">GrowPartner · Better partnerships, together.</p>
      </aside>
      <main className="flex items-center px-6 py-10 sm:px-12 lg:px-16">
        <div className="w-full">
          <Link href="/" className="mb-8 inline-flex lg:hidden" aria-label="GrowPartner home"><BrandLogo /></Link>
          <span className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#dce8d7] bg-[#f1f6ed] text-[#527745]"><Mail className="h-5 w-5" aria-hidden="true" /></span>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">Account setup</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-[#16241f]">Welcome to GrowPartner</h1>
          <p className="mb-7 mt-2 text-sm leading-6 text-[#758278]">Create a password and enter the six-digit code from your invitation email to activate your account.</p>
          <form onSubmit={onSubmit} className="space-y-4">
            <Input label="Full name (optional)" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" />
            <Input label="Create password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" hint="At least 8 characters, including an uppercase letter and a number." />
            <Input label="Email verification code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter the 6-digit code" />
            <Button type="submit" loading={loading} className="mt-2 w-full">Activate account <ArrowRight className="h-4 w-4" /></Button>
          </form>
          <div className="mt-6 flex items-start gap-2 rounded-xl border border-[#e3eadf] bg-[#f8faf6] px-4 py-3 text-xs leading-5 text-[#667a69]"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#668c4b]" aria-hidden="true" /><p>Use the code from the same email as your invitation link.</p></div>
          <p className="mt-6 text-center text-xs text-[#758278]">Didn’t receive your email? <Link href="/resend-verification" className="font-semibold text-[#496a3f] hover:underline">Request a new setup email</Link></p>
        </div>
      </main>
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={<div className="text-xs text-white/60">Loading...</div>}>
      <AcceptInviteForm />
    </Suspense>
  );
}
