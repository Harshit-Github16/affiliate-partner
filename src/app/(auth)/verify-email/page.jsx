'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { apiRequest } from '@/lib/api-client';
import { Button, Card, Input } from '@/components/ui';

function VerifyEmailInner() {
  const params = useSearchParams();
  const token = params.get('token') || '';
  const [state, setState] = useState({ loading: true, error: '', email: '' });
  const submittedToken = useRef(null);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setState({ loading: false, error: '', email: '' });
      return;
    }
    if (submittedToken.current === token) return;
    submittedToken.current = token;
    apiRequest('/api/auth/verify-email', { method: 'POST', body: { token } })
      .then((data) => setState({ loading: false, error: '', email: data.email }))
      .catch((err) => setState({ loading: false, error: err.message, email: '' }));
  }, [token]);

  async function verifyCode(event) {
    event.preventDefault();
    setSubmitting(true);
    try { const data = await apiRequest('/api/auth/verify-email', { method: 'POST', body: { email, otp } }); setState({ loading: false, error: '', email: data.email }); }
    catch (error) { setState({ loading: false, error: error.message, email: '' }); }
    finally { setSubmitting(false); }
  }

  return (
    <Card className="w-full max-w-md space-y-4 border-[#3a4241] bg-[#273332] p-7 text-center shadow-[0_24px_70px_rgba(0,0,0,0.4)]">
      {state.loading ? (
        <p className="text-sm text-white/60">Verifying your email address...</p>
      ) : !state.email && !token ? (
        <><h1 className="text-base font-semibold">Verify your email</h1><p className="text-xs text-white/60">Enter your email and six-digit verification code.</p><form onSubmit={verifyCode} className="space-y-3 text-left"><Input label="Email address" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /><Input label="Verification code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={otp} onChange={(event) => setOtp(event.target.value)} />{state.error && <p role="alert" className="text-xs text-red-300">{state.error}</p>}<Button type="submit" loading={submitting} className="w-full">Verify email</Button></form><Link href="/resend-verification" className="block text-sm font-medium text-[#496a3f] hover:underline">Request a new code</Link></>
      ) : state.error ? (
        <>
          <h1 className="text-base font-semibold text-red-300">Verification Failed</h1>
          <p className="text-xs text-white/60">{state.error}</p>
          <Link href="/resend-verification" className="block text-sm font-medium text-[#496a3f] hover:underline">Request a new verification code</Link>
        </>
      ) : (
        <>
          <h1 className="text-base font-semibold text-white">Email Verified!</h1>
          <p className="text-xs text-white/70">
            Your account ({state.email}) is now active.
          </p>
        </>
      )}
      <Link href="/login" className="block">
        <Button variant="contrast" className="w-full">Continue to Sign In</Button>
      </Link>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="text-xs text-white/60">Loading...</div>}>
      <VerifyEmailInner />
    </Suspense>
  );
}
