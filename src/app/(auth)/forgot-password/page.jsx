'use client';

import { useState } from 'react';
import Link from 'next/link';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { Button, Card, Input } from '@/components/ui';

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
    <Card className="w-full max-w-md space-y-4 border-[#3a4241] bg-[#273332] p-7 shadow-[0_24px_70px_rgba(0,0,0,0.4)]">
      <div>
        <h1 className="text-lg font-semibold text-white">Reset your password</h1>
        <p className="mt-1 text-xs text-white/60">
          Enter your account email to receive a password reset link.
        </p>
      </div>

      {result ? (
        <div className="space-y-3 text-xs">
          <p className="text-white/75">
            If an account matches <strong className="text-white">{email}</strong>, a reset token has been generated.
          </p>
          {result.devResetToken && (
            <Link
              href={`/reset-password?token=${result.devResetToken}`}
              className="block rounded-xl border border-[#3a4241] bg-[#142423] p-3 font-medium text-white underline"
            >
              Dev Preview: Open Reset Password Page
            </Link>
          )}
          <Link href="/login">
            <Button variant="secondary" className="w-full">
              Back to Sign In
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
          />
          <Button type="submit" variant="contrast" loading={loading} className="w-full">
            Send Reset Link
          </Button>
          <Link href="/login" className="block text-center text-xs text-white/70 hover:text-white hover:underline">
            Back to Sign In
          </Link>
        </form>
      )}
    </Card>
  );
}
