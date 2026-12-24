'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { formatCurrencyMinor, formatDateTime } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import { StatCard, StatusBadge } from '@/components/ui';

export default function AdminCommissionsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'commissions', page, status],
    queryFn: () => apiRequest(`/api/admin/commissions?page=${page}&limit=20&status=${status}`), });

  const summary = data?.summary || {};

  const columns = [
    { key: 'company', header: 'Company', render: (e) => e.companyId?.name || '—' },
    { key: 'affiliate', header: 'Affiliate', render: (e) => e.affiliateUserId?.name || '—' },
    {
      key: 'entryType',
      header: 'Ledger Entry',
      render: (e) => <span className="capitalize">{e.entryType.replace(/_/g, ' ')}</span>, },
    {
      key: 'amountMinor',
      header: 'Amount',
      render: (e) => (
        <span className={e.direction === 'debit' ? 'text-red-600 font-medium' : 'font-medium'}>
          {e.direction === 'debit' ? '-' : '+'}
          {formatCurrencyMinor(e.amountMinor, e.currency)}
        </span>
      ), },
    { key: 'status', header: 'Status', render: (e) => e.status === 'pending' && e.ruleSnapshot?.requiresOrderVerification ? <span className="text-amber-700">Locked · Order verification pending</span> : <StatusBadge status={e.status} /> },
    { key: 'createdAt', header: 'Recorded', render: (e) => formatDateTime(e.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Global Commission Ledger</h1>
        <p className="text-xs text-slate-500">Immutable ledger monitoring across all companies.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="Pending" value={formatCurrencyMinor(summary.pending?.totalMinor || 0)} />
        <StatCard label="Available" value={formatCurrencyMinor(summary.available?.totalMinor || 0)} />
        <StatCard label="Paid" value={formatCurrencyMinor(summary.paid?.totalMinor || 0)} />
        <StatCard label="Reversed" value={formatCurrencyMinor(summary.reversed?.totalMinor || 0)} />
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
          { value: 'available', label: 'Available' },
          { value: 'processing', label: 'Processing' },
          { value: 'paid', label: 'Paid' },
          { value: 'reversed', label: 'Reversed' },
        ]}
        pagination={data?.pagination}
        onPageChange={setPage}
      />
    </div>
  );
}
