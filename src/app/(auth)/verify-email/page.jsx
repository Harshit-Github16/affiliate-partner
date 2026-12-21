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
      return;
    }
    apiRequest('/api/auth/verify-email', { method: 'POST', body: { token } })
      .then((data) => setState({ loading: false, error: '', email: data.email }))
      .catch((err) => setState({ loading: false, error: err.message, email: '' }));
  }, [token]);

  return (
    <Card className="w-full max-w-md space-y-4 border-[#3a4241] bg-[#273332] p-7 text-center shadow-[0_24px_70px_rgba(0,0,0,0.4)]">
      {state.loading ? (
        <p className="text-sm text-white/60">Verifying your email address...</p>
      ) : state.error ? (
        <>
          <h1 className="text-base font-semibold text-red-300">Verification Failed</h1>
          <p className="text-xs text-white/60">{state.error}</p>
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
