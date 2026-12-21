'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { ArrowUpRight, Check, Copy, Eye, EyeOff, Plus, KeyRound, Code2, ShieldCheck } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { formatDateTime } from '@/utils/format';
import { Button, Card, EmptyState, Input, Modal, Skeleton, StatusBadge } from '@/components/ui';

export default function CompanyApiKeysPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Production Key');
  const [newKeyResult, setNewKeyResult] = useState(null);
  const [revealed, setRevealed] = useState({});
  const [copiedId, setCopiedId] = useState('');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['company', 'api-keys'],
    queryFn: () => apiRequest('/api/companies/api-keys'), });

  function copyKey(keyId, label, value) {
    if (!value) return;
    navigator.clipboard?.writeText(value);
    setCopiedId(keyId);
    toast(`${label} copied`);
    setTimeout(() => setCopiedId(''), 1800); }

  async function onCreate(e) {
    e.preventDefault();
    try {
      const res = await apiRequest('/api/companies/api-keys', {
        method: 'POST',
        body: { name }, });
      setNewKeyResult(res);
      queryClient.invalidateQueries({ queryKey: ['company', 'api-keys'] });
      toast('API Key pair generated'); } catch (err) {
      toast(err.message, 'error'); } }

  async function revokeKey(id) {
    try {
      await apiRequest(`/api/companies/api-keys/${id}`, { method: 'DELETE' });
      queryClient.invalidateQueries({ queryKey: ['company', 'api-keys'] });
      toast('API Key revoked'); } catch (err) {
      toast(err.message, 'error'); } }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">API Keys</h1>
          <p className="text-xs text-slate-500">
            Copy your Publishable Project Key for the website SDK and Secret API Key for S2S webhooks.
          </p>
        </div>
        <Button
          onClick={() => {
            setNewKeyResult(null);
            setOpen(true); }}
        >
          <Plus className="h-4 w-4" /> Generate Key Pair
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="flex items-start gap-4 p-5">
          <span className="rounded-md border border-[#3a4241] bg-[#142423] p-2.5 text-white"><KeyRound className="h-5 w-5" /></span>
          <div><p className="text-xs text-white/60">Active key pairs</p><p className="mt-1 text-2xl font-semibold text-white">{isLoading ? '—' : (data?.items || []).filter((key) => key.isActive).length}</p><p className="mt-1 text-[11px] text-white/55">Keys currently enabled for this company</p></div>
        </Card>
        <Card className="flex items-start gap-4 p-5">
          <span className="rounded-md border border-[#3a4241] bg-[#142423] p-2.5 text-white"><Code2 className="h-5 w-5" /></span>
          <div><h2 className="text-sm font-semibold text-white">Website SDK</h2><p className="mt-2 text-xs leading-5 text-white/60">Use your publishable key to connect referral tracking on your website.</p></div>
        </Card>
        <Card className="flex items-start gap-4 p-5">
          <span className="rounded-md border border-[#3a4241] bg-[#142423] p-2.5 text-white"><ShieldCheck className="h-5 w-5" /></span>
          <div><h2 className="text-sm font-semibold text-white">Server credentials</h2><p className="mt-2 text-xs leading-5 text-white/60">Keep secret keys on your server. Never include them in browser code.</p></div>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between"><h2 className="text-sm font-semibold text-white">Manage credentials</h2><Link href="/company/integrations" className="inline-flex items-center gap-1 text-xs font-medium text-white/80 hover:text-white hover:underline">Integration guide <ArrowUpRight className="h-3.5 w-3.5" /></Link></div>
        {isLoading && <Skeleton className="h-40 w-full" />}
        {isError && <Card className="p-5"><EmptyState title="Could not load API keys" description="Try loading your company credentials again." action={<Button onClick={() => refetch()}>Try again</Button>} /></Card>}
        {!isLoading && !isError && !data?.items?.length && <Card><EmptyState icon={KeyRound} title="No key pairs yet" description="Generate a key pair to connect your website and server." action={<Button onClick={() => { setNewKeyResult(null); setOpen(true); }}>Generate key pair</Button>} /></Card>}
        {(data?.items || []).map((k) => {
          const isShown = Boolean(revealed[k._id]);
          return (
            <Card key={k._id} className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <p className="text-sm font-semibold">{k.name}</p>
                  <StatusBadge status={k.isActive ? 'active' : 'inactive'} />
                  <span className="text-xs text-slate-400">
                    Last used: {formatDateTime(k.lastUsedAt)}
                  </span>
                </div>
                {k.isActive && (
                  <Button size="sm" variant="danger" onClick={() => revokeKey(k._id)}>
                    Revoke
                  </Button>
                )}
              </div>

              <div className="grid gap-4 p-5 xl:grid-cols-2">
                <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-[#fafafa] px-3.5 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-slate-500">Publishable Key (SDK)</p>
                    <p className="font-mono text-slate-900 break-all">{k.publishableKey}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => copyKey(`${k._id}-pk`, 'Publishable Key', k.publishableKey)}
                    aria-label="Copy Publishable Key"
                  >
                    {copiedId === `${k._id}-pk` ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-[#fafafa] px-3.5 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-slate-500">Secret Key (Server S2S)</p>
                    <p className="font-mono text-slate-900 break-all">
                      {isShown && k.secretKey ? k.secretKey : k.secretKeyMasked}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {k.secretKey && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setRevealed((prev) => ({ ...prev, [k._id]: !prev[k._id] }))}
                        aria-label={isShown ? 'Hide Secret Key' : 'Show Secret Key'}
                      >
                        {isShown ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        copyKey(`${k._id}-sk`, 'Secret Key', k.secretKey || k.secretKeyMasked) }
                      aria-label="Copy Secret Key"
                    >
                      {copiedId === `${k._id}-sk` ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ); })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Generate API Key Pair">
        {newKeyResult ? (
          <div className="space-y-3 text-xs">
            <div className="space-y-2.5 rounded-xl border border-[#3a4241] bg-[#142423] p-4 text-white">
              <p className="font-semibold text-white">API Key Pair Created</p>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[#3a4241] bg-[#273332] px-3 py-2">
                <div className="min-w-0">
                  <p className="text-[11px] text-white/55">Publishable Key</p>
                  <p className="font-mono break-all text-white">{newKeyResult.apiKey.publishableKey}</p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    copyKey('new-pk', 'Publishable Key', newKeyResult.apiKey.publishableKey) }
                >
                  {copiedId === 'new-pk' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                </Button>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[#3a4241] bg-[#273332] px-3 py-2">
                <div className="min-w-0">
                  <p className="text-[11px] text-white/55">Secret Key</p>
                  <p className="font-mono break-all text-white">{newKeyResult.rawSecretKey}</p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => copyKey('new-sk', 'Secret Key', newKeyResult.rawSecretKey)}
                >
                  {copiedId === 'new-sk' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                </Button>
              </div>
            </div>
            <div className="flex justify-end">
              <Button variant="contrast" onClick={() => setOpen(false)}>Done</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={onCreate} className="space-y-4">
            <Input
              label="Key Label"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Generate</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
