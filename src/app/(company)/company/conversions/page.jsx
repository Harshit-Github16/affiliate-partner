'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { formatCurrencyMinor, formatDateTime } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import { Badge, StatusBadge } from '@/components/ui';

export default function CompanyConversionsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['company', 'conversions', page, search, status],
    queryFn: () =>
      apiRequest( `/api/companies/conversions?page=${page}&limit=20&search=${encodeURIComponent(search)}&status=${status}`
      ), });

  const columns = [
    { key: 'eventId', header: 'Event ID', render: (c) => <span className="font-mono">{c.eventId}</span> },
    { key: 'externalCustomerId', header: 'Customer ID', render: (c) => <span className="font-mono">{c.externalCustomerId}</span> },
    { key: 'affiliate', header: 'Affiliate', render: (c) => c.affiliateUserId?.name || '—' },
    { key: 'referralCode', header: 'Code', render: (c) => <Badge tone="indigo">{c.referralCode}</Badge> },
    {
      key: 'plan',
      header: 'Plan',
      render: (c) => (
        <div>
          <p className="font-medium text-slate-900">{c.plan?.name || c.plan?.id || '—'}</p>
          {c.plan?.billingCycle && (
            <p className="text-[11px] capitalize text-slate-500">{c.plan.billingCycle}</p>
          )}
        </div>
      ),
    },
    { key: 'eventType', header: 'Type', render: (c) => <span className="capitalize">{c.eventType}</span> },
    {
      key: 'originalPriceMinor',
      header: 'Plan Price',
      render: (c) => c.originalPriceMinor == null ? '—' : formatCurrencyMinor(c.originalPriceMinor, c.currency),
    },
    {
      key: 'discountMinor',
      header: 'Discount',
      render: (c) =>
        c.discountMinor == null ? '—' : (
          <span className="text-emerald-700">{formatCurrencyMinor(c.discountMinor, c.currency)}</span>
        ),
    },
    {
      key: 'amountMinor',
      header: 'Payable Amount',
      render: (c) => <span className="font-semibold text-slate-900">{formatCurrencyMinor(c.amountMinor, c.currency)}</span>,
    },
    { key: 'paymentStatus', header: 'Status', render: (c) => <StatusBadge status={c.paymentStatus} /> },
    { key: 'occurredAt', header: 'Occurred', render: (c) => formatDateTime(c.occurredAt) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Conversions</h1>
        <p className="text-xs text-slate-500">Purchases, renewals, refunds, and cancellations received via S2S.</p>
      </div>
      <DataTable
        columns={columns}
        rows={data?.items || []}
        loading={isLoading}
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1); }}
        statusFilter={status}
        onStatusFilterChange={(v) => {
          setStatus(v);
          setPage(1); }}
        statusOptions={[
          { value: 'purchase', label: 'Purchase' },
          { value: 'renewal', label: 'Renewal' },
          { value: 'refund', label: 'Refund' },
        ]}
        pagination={data?.pagination}
        onPageChange={setPage}
      />
    </div>
  );
}
