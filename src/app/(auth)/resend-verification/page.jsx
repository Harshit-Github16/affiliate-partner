'use client';

import { useState } from 'react';
import Link from 'next/link';
import { apiRequest } from '@/lib/api-client';
import { Button, Card, Input } from '@/components/ui';

export default function ResendVerificationPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  async function submit(event) {
    event.preventDefault(); setLoading(true); setMessage('');
    try { await apiRequest('/api/auth/resend-verification', { method: 'POST', body: { email } }); setMessage('If verification is needed, instructions will be sent.'); }
    catch (error) { setMessage(error.message); }
    finally { setLoading(false); }
  }
  return <Card className="w-full max-w-md space-y-5 p-7"><h1 className="text-xl font-semibold">Verify your email</h1><p className="text-sm text-[#65766a]">Enter your email to request a new setup email or verification code.</p><form onSubmit={submit} className="space-y-4"><Input label="Email address" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /><Button type="submit" loading={loading} className="w-full">Send email</Button></form>{message && <p role="status" className="text-sm text-[#405346]">{message}</p>}<Link href="/login" className="inline-block text-sm font-medium text-[#496a3f] hover:underline">Back to sign in</Link></Card>;
}
