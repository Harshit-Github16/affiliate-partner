'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Copy, Eye, EyeOff } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { useBreadcrumb, useToast } from '@/components/providers/AppProviders';
import { formatCurrencyMinor } from '@/utils/format';
import { Button, Card, Skeleton, StatCard, StatusBadge } from '@/components/ui';

export default function AdminCompanyDetailsPage() {
  const { id } = useParams();
  const { toast } = useToast();
  const { setBreadcrumbLabel } = useBreadcrumb();
  const queryClient = useQueryClient();
  const [revealedKeys, setRevealedKeys] = useState({});
  const [copiedId, setCopiedId] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'company', id],
    queryFn: () => apiRequest(`/api/admin/companies/${id}`), });

  const company = data?.company;

  useEffect(() => {
    if (company?.name && id) {
      setBreadcrumbLabel(id, company.name); } }, [company?.name, id, setBreadcrumbLabel]);

  function copyKey(keyId, label, value) {
    if (!value) return;
    navigator.clipboard?.writeText(value);
    setCopiedId(keyId);
    toast(`${label} copied`);
    setTimeout(() => setCopiedId(''), 1800); }

  async function updateStatus(nextStatus) {
    try {
      await apiRequest(`/api/admin/companies/${id}`, {
        method: 'PATCH',
        body: { status: nextStatus }, });
      queryClient.invalidateQueries({ queryKey: ['admin', 'company', id] });
      toast(`Company status set to ${nextStatus}`); } catch (err) {
      toast(err.message, 'error'); } }

  async function updateVisibility(nextPublic) {
    try {
      await apiRequest(`/api/admin/companies/${id}`, {
        method: 'PATCH',
        body: { isPublic: nextPublic }, });
      queryClient.invalidateQueries({ queryKey: ['admin', 'company', id] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'companies'] });
      toast(`Company visibility set to ${nextPublic ? 'Public' : 'Private'}`); } catch (err) {
      toast(err.message, 'error'); } }

  async function resetAdmin(adminUserId) {
    try {
      const res = await apiRequest(`/api/admin/companies/${id}/reset-admin`, {
        method: 'POST',
        body: { adminUserId }, });
      toast(
        res.devResetToken
          ? `Reset initiated (Dev token: ${res.devResetToken})`
          : 'Password reset link sent to Company Admin'
      ); } catch (err) {
      toast(err.message, 'error'); } }

  if (isLoading) return <Skeleton className="h-64 w-full" />;
  if (!company) return <p className="text-sm text-slate-500">Company not found.</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold">{company.name}</h1>
            <StatusBadge status={company.status} />
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                company.isPublic
                  ? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                  : 'border border-[#3a4241] bg-[#273332] text-white/65'
              }`}
            >
              {company.isPublic ? 'Public' : 'Private'}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {company.website} · {company.category} · Contact: {company.contactPerson} ({company.mobile})
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => updateVisibility(!company.isPublic)}
          >
            {company.isPublic ? 'Make Private' : 'Make Public'}
          </Button>
          {company.status !== 'active' && (
            <Button size="sm" onClick={() => updateStatus('active')}>
              Activate
            </Button>
          )}
          {company.status !== 'inactive' && (
            <Button size="sm" variant="secondary" onClick={() => updateStatus('inactive')}>
              Deactivate
            </Button>
          )}
          {company.status !== 'suspended' && (
            <Button size="sm" variant="danger" onClick={() => updateStatus('suspended')}>
              Suspend
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="Affiliates" value={data.partnerships?.length || 0} />
        <StatCard label="Conversions" value={data.conversions?.length || 0} />
        <StatCard
          label="Available Commissions"
          value={formatCurrencyMinor(data.commissionSummary?.available || 0, company.settings?.defaultCurrency)}
        />
        <StatCard
          label="Paid Commissions"
          value={formatCurrencyMinor(data.commissionSummary?.paid || 0, company.settings?.defaultCurrency)}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5 space-y-3">
          <h2 className="text-sm font-semibold">Company Admins</h2>
          {(data.admins || []).map((admin) => (
            <div key={admin._id} className="flex items-center justify-between border-b border-slate-100 pb-2.5 text-xs last:border-0 ">
              <div>
                <p className="font-medium">{admin.name}</p>
                <p className="text-slate-500">{admin.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={admin.status} />
                <Button size="sm" variant="secondary" onClick={() => resetAdmin(admin._id)}>
                  Reset Access
                </Button>
              </div>
            </div>
          ))}
        </Card>

        <Card className="p-5 space-y-4">
          <h2 className="text-sm font-semibold">Integration &amp; API Keys</h2>
          {(data.apiKeys || []).map((k) => {
            const isShown = Boolean(revealedKeys[k._id]);
            return (
              <div
                key={k._id}
                className="space-y-2.5 rounded-lg border border-slate-200 bg-[#fafafa] p-3.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-slate-900">{k.name}</p>
                  <StatusBadge status={k.isActive ? 'active' : 'inactive'} />
                </div>

                <div className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-[#fdfdfd] px-3 py-2">
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-400">Publishable Key</p>
                    <p className="font-mono text-slate-800 break-all">{k.publishableKey}</p>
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

                <div className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-[#fdfdfd] px-3 py-2">
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-400">Secret Key</p>
                    <p className="font-mono text-slate-800 break-all">
                      {isShown && k.secretKey ? k.secretKey : k.secretKeyMasked}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {k.secretKey && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          setRevealedKeys((prev) => ({ ...prev, [k._id]: !prev[k._id] })) }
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
            ); })}
        </Card>
      </div>
    </div>
  );
}
