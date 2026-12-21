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
        body: { email }, });
      setResult(data);
      toast('Reset instructions sent if account exists'); } catch (err) {
      toast(err.message, 'error'); } finally {
      setLoading(false); } }

  return (
    <Card className="w-full max-w-md bg-white/95 p-6 shadow-md backdrop-blur-md space-y-4">
        <div>
          <h1 className="text-lg font-semibold">Reset your password</h1>
          <p className="mt-1 text-xs text-slate-500">
            Enter your account email to receive a password reset link.
          </p>
        </div>

        {result ? (
          <div className="space-y-3 text-xs">
            <p className="text-slate-600 ">
              If an account matches <strong>{email}</strong>, a reset token has been generated.
            </p>
            {result.devResetToken && (
              <Link
                href={`/reset-password?token=${result.devResetToken}`}
                className="block rounded-lg border border-amber-200 bg-amber-50 p-3 font-medium text-amber-900 underline"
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
            <Button type="submit" loading={loading} className="w-full">
              Send Reset Link
            </Button>
          </form>
        )}
      </Card>
  );
}
