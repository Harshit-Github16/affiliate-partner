'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { formatCurrencyMinor, formatDateTime } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import PayoutActionModal from '@/components/modals/PayoutActionModal';
import { Button, StatusBadge } from '@/components/ui';

export default function AdminPayoutsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [selectedPayout, setSelectedPayout] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'payouts', page, status],
    queryFn: () => apiRequest(`/api/admin/payouts?page=${page}&limit=20&status=${status}`), });

  const columns = [
    { key: 'company', header: 'Company', render: (p) => p.companyId?.name || '—' },
    { key: 'affiliate', header: 'Affiliate', render: (p) => p.affiliateUserId?.name || '—' },
    {
      key: 'requestedAmountMinor',
      header: 'Gross',
      render: (p) => formatCurrencyMinor(p.requestedAmountMinor, p.currency), },
    {
      key: 'tdsMinor',
      header: 'TDS',
      render: (p) => formatCurrencyMinor(p.tdsMinor, p.currency), },
    {
      key: 'netPayableMinor',
      header: 'Net Payable',
      render: (p) => (
        <span className="font-semibold">{formatCurrencyMinor(p.netPayableMinor, p.currency)}</span>
      ), },
    { key: 'status', header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
    { key: 'createdAt', header: 'Requested', render: (p) => formatDateTime(p.createdAt) },
    {
      key: 'actions',
      header: 'Action',
      render: (p) => (
        <Button size="sm" variant="secondary" onClick={() => setSelectedPayout(p)}>
          Manage
        </Button>
      ), },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Global Payout Requests</h1>
        <p className="text-xs text-slate-500">
          Review, approve, process, and record payment confirmations across the platform.
        </p>
      </div>

      <DataTable
        columns={columns}
        rows={data?.items || []}
        loading={isLoading}
        statusFilter={status}
        onStatusFilterChange={(val) => {
          setStatus(val);
          setPage(1); }}
        statusOptions={[
          { value: 'pending', label: 'Pending' },
          { value: 'approved', label: 'Approved' },
          { value: 'processing', label: 'Processing' },
          { value: 'paid', label: 'Paid' },
          { value: 'rejected', label: 'Rejected' },
          { value: 'failed', label: 'Failed' },
        ]}
        pagination={data?.pagination}
        onPageChange={setPage}
      />

      <PayoutActionModal
        payout={selectedPayout}
        apiBasePath="/api/admin/payouts"
        onClose={() => setSelectedPayout(null)}
        onUpdated={() => queryClient.invalidateQueries({ queryKey: ['admin', 'payouts'] })}
      />
    </div>
  );
}
