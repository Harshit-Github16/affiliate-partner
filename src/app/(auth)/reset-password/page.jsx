'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { Button, Card, Input } from '@/components/ui';

function ResetPasswordForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: { token, password },
      });
      toast('Password updated! Please sign in.');
      router.replace('/login');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md space-y-4 border-[#3a4241] bg-[#273332] p-7 shadow-[0_24px_70px_rgba(0,0,0,0.4)]">
      <h1 className="text-lg font-semibold text-white">Set a new password</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="New Password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Min 8 chars, 1 uppercase, 1 number"
        />
        <Button type="submit" variant="contrast" loading={loading} className="w-full">
          Update Password
        </Button>
      </form>
      <Link href="/login" className="block text-center text-xs text-white/70 hover:text-white hover:underline">
        Back to Sign In
      </Link>
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="text-xs text-white/60">Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
