'use client';

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ShieldCheck } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { useAuth, useToast } from '@/components/providers/AppProviders';
import { Badge, Button, Card, Input } from '@/components/ui';

export default function MfaSettingsCard() {
  const { data: user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [setupData, setSetupData] = useState(null);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  async function startSetup() {
    setLoading(true);
    try {
      const data = await apiRequest('/api/auth/mfa/setup', { method: 'POST' });
      setSetupData(data);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  async function enableMfa(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await apiRequest('/api/auth/mfa/enable', { method: 'POST', body: { code } });
      setSetupData(null);
      setCode('');
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      toast('Two-factor authentication enabled');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  async function disableMfa(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await apiRequest('/api/auth/mfa/disable', { method: 'POST', body: { code } });
      setCode('');
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      toast('Two-factor authentication disabled');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="space-y-4 p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-white/80" />
          <div>
            <h3 className="text-sm font-semibold text-white">Two-Factor Authentication (TOTP MFA)</h3>
            <p className="text-xs text-white/60">
              Protect privileged admin access using Google Authenticator or Authy.
            </p>
          </div>
        </div>
        <Badge tone={user?.mfaEnabled ? 'green' : 'slate'}>
          {user?.mfaEnabled ? 'Enabled' : 'Disabled'}
        </Badge>
      </div>

      {user?.mfaEnabled ? (
        <form onSubmit={disableMfa} className="flex flex-wrap items-end gap-3">
          <Input
            label="Authenticator Code to Disable"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="123456"
            maxLength={6}
            required
          />
          <Button type="submit" variant="danger" loading={loading}>
            Disable MFA
          </Button>
        </form>
      ) : setupData ? (
        <form onSubmit={enableMfa} className="space-y-3 rounded-xl border border-[#3a4241] bg-[#142423] p-4">
          <p className="text-xs text-white/75">
            Add this secret key to your authenticator app:
          </p>
          <code className="block select-all rounded-lg border border-[#3a4241] bg-[#273332] px-3 py-2 font-mono text-xs text-white">
            {setupData.secret}
          </code>
          <div className="flex flex-wrap items-end gap-3">
            <Input
              label="Verify 6-digit Code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              maxLength={6}
              required
            />
            <Button type="submit" variant="contrast" loading={loading}>
              Verify & Enable
            </Button>
          </div>
        </form>
      ) : (
        <Button variant="contrast" onClick={startSetup} loading={loading}>
          Set Up Authenticator MFA
        </Button>
      )}
    </Card>
  );
}
