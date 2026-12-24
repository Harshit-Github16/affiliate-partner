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

  const { data, isLoading, isError, refetch } = useQuery({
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
    { key: 'taxAmountMinor', header: 'GST / tax', render: (c) => c.taxAmountMinor == null ? 'Not provided' : formatCurrencyMinor(c.taxAmountMinor, c.currency) },
    { key: 'paymentStatus', header: 'Reported payment', render: (c) => <StatusBadge status={c.paymentStatus} /> },
    { key: 'processingStatus', header: 'Processing', render: (c) => <StatusBadge status={c.processingStatus || 'legacy_unknown'} /> },
    { key: 'occurredAt', header: 'Occurred', render: (c) => formatDateTime(c.occurredAt) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Conversions</h1>
        <p className="text-xs text-slate-500">Purchases, renewals, refunds, and cancellations received via S2S.</p>
        <p className="mt-2 text-xs text-slate-500">Payment status is company-reported. Failed or unknown processing requires reconciliation; it does not confirm a reward was created.</p>
      </div>
      {isError && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">Conversions could not be loaded. <button type="button" className="font-semibold underline" onClick={() => refetch()}>Try again</button></div>}
      {!isError && (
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
      )}
    </div>
  );
}
