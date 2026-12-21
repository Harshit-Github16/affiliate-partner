'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { formatCommission, formatCurrencyMinor } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import { Badge, Button, StatusBadge } from '@/components/ui';

export default function AffiliateCompaniesPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['affiliate', 'partnerships', page],
    queryFn: () => apiRequest(`/api/affiliates/partnerships?page=${page}&limit=20`), });

  async function acceptInvite(partnershipId) {
    try {
      await apiRequest(`/api/affiliates/partnerships/${partnershipId}/accept`, { method: 'POST' });
      toast('Invitation accepted! Partnership is now active.');
      queryClient.invalidateQueries({ queryKey: ['affiliate', 'partnerships'] }); } catch (err) {
      toast(err.message, 'error'); } }

  const columns = [
    {
      key: 'company',
      header: 'Company',
      render: (p) => (
        <div>
          <p className="font-semibold">{p.companyId?.name}</p>
          <p className="text-[11px] text-slate-400">{p.companyId?.category}</p>
        </div>
      ), },
    { key: 'status', header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
    {
      key: 'primaryCode',
      header: 'Promo Code',
      render: (p) =>
        p.primaryCode ? <Badge tone="indigo">{p.primaryCode}</Badge> : <span className="text-slate-400">Pending</span>, },
    {
      key: 'commission',
      header: 'Commission',
      render: (p) =>
        formatCommission(
          p.commissionOverride?.commissionType || p.programId?.commissionType,
          p.commissionOverride?.commissionValue ?? p.programId?.commissionValue,
          p.companyId?.settings?.defaultCurrency
        ), },
    { key: 'totalReferrals', header: 'Referrals' },
    { key: 'totalConversions', header: 'Conversions' },
    {
      key: 'totalEarningsMinor',
      header: 'Earnings',
      render: (p) =>
        formatCurrencyMinor(p.totalEarningsMinor, p.companyId?.settings?.defaultCurrency), },
    {
      key: 'actions',
      header: 'Actions',
      render: (p) =>
        p.status === 'pending_acceptance' ? (
          <Button size="sm" onClick={() => acceptInvite(p._id)}>
            Accept Invite
          </Button>
        ) : p.referralLink ? (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              navigator.clipboard?.writeText(p.referralLink);
              toast('Referral link copied'); }}
          >
            Copy Link
          </Button>
        ) : null, },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">My Companies</h1>
        <p className="text-xs text-slate-500">
          Isolated company partnerships, commission terms, and per-brand tracking codes.
        </p>
      </div>
      <DataTable
        columns={columns}
        rows={data?.items || []}
        loading={isLoading}
        pagination={data?.pagination}
        onPageChange={setPage}
      />
    </div>
  );
}
