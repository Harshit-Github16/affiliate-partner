'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { apiRequest } from '@/lib/api-client';
import { Button, Card } from '@/components/ui';

function VerifyEmailInner() {
  const params = useSearchParams();
  const token = params.get('token') || '';
  const [state, setState] = useState({ loading: true, error: '', email: '' });

  useEffect(() => {
    if (!token) {
      setState({ loading: false, error: 'Missing verification token', email: '' });
      return; }
    apiRequest('/api/auth/verify-email', { method: 'POST', body: { token } })
      .then((data) => setState({ loading: false, error: '', email: data.email }))
      .catch((err) => setState({ loading: false, error: err.message, email: '' })); }, [token]);

  return (
    <Card className="w-full max-w-md bg-white/95 p-6 shadow-md backdrop-blur-md text-center space-y-4">
      {state.loading ? (
        <p className="text-sm text-slate-500">Verifying your email address...</p>
      ) : state.error ? (
        <>
          <h1 className="text-base font-semibold text-red-600">Verification Failed</h1>
          <p className="text-xs text-slate-500">{state.error}</p>
        </>
      ) : (
        <>
          <h1 className="text-base font-semibold text-emerald-600">Email Verified!</h1>
          <p className="text-xs text-slate-600 ">
            Your account ({state.email}) is now active.
          </p>
        </>
      )}
      <Link href="/login" className="block">
        <Button className="w-full">Continue to Sign In</Button>
      </Link>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="text-xs text-slate-500">Loading...</div>}>
      <VerifyEmailInner />
    </Suspense>
  );
}
