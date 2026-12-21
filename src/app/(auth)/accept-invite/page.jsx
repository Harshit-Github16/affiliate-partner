'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { Button, Card, Input } from '@/components/ui';

function AcceptInviteForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const token = params.get('token') || '';
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await apiRequest('/api/auth/accept-invite', {
        method: 'POST',
        body: { token, password, ...(name ? { name } : {}) },
      });
      toast('Invitation accepted! Sign in to access your dashboard.');
      router.replace('/login');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md space-y-4 border-[#3a4241] bg-[#273332] p-7 shadow-[0_24px_70px_rgba(0,0,0,0.4)]">
      <div>
        <h1 className="text-lg font-semibold text-white">Accept GrowPartner Invitation</h1>
        <p className="mt-1 text-xs text-white/60">
          Set a strong password to claim and activate your invited account.
        </p>
      </div>
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Full Name (optional)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Confirm your name"
        />
        <Input
          label="Set Password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Min 8 chars, 1 uppercase, 1 number"
        />
        <Button type="submit" variant="contrast" loading={loading} className="w-full">
          Claim Account
        </Button>
      </form>
    </Card>
  );
}

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={<div className="text-xs text-white/60">Loading...</div>}>
      <AcceptInviteForm />
    </Suspense>
  );
}
