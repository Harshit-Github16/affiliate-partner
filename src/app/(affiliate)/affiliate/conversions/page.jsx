'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { formatCurrencyMinor, formatDateTime } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/ui';

export default function AffiliateConversionsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['affiliate', 'conversions', page],
    queryFn: () => apiRequest(`/api/affiliates/conversions?page=${page}&limit=20`),
  });
  const columns = [
    { key: 'company', header: 'Company', render: (row) => row.companyId?.name || '—' },
    { key: 'eventId', header: 'Event', render: (row) => <span className="font-mono">{row.eventId}</span> },
    { key: 'eventType', header: 'Type', render: (row) => <span className="capitalize">{row.eventType?.replace(/_/g, ' ')}</span> },
    { key: 'plan', header: 'Plan', render: (row) => row.plan?.name || row.plan?.id || '—' },
    { key: 'amount', header: 'Reported amount', render: (row) => formatCurrencyMinor(row.amountMinor, row.currency) },
    { key: 'tax', header: 'GST / tax', render: (row) => row.taxAmountMinor == null ? 'Not provided' : formatCurrencyMinor(row.taxAmountMinor, row.currency) },
    { key: 'paymentStatus', header: 'Company reported', render: (row) => <StatusBadge status={row.paymentStatus} /> },
    { key: 'processingStatus', header: 'Processing', render: (row) => <StatusBadge status={row.processingStatus || 'legacy_unknown'} /> },
    { key: 'occurredAt', header: 'Occurred', render: (row) => formatDateTime(row.occurredAt) },
  ];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Transactions</h1>
        <p className="mt-1 text-xs text-slate-500">Purchase, renewal and refund events attributed to your partnerships.</p>
        <p className="mt-2 text-xs text-slate-500">Payment status is reported by the company and is not proof of payment to you. See <Link href="/affiliate/earnings" className="font-semibold text-emerald-800 underline">earnings</Link> for commission status.</p>
      </div>
      {isError ? (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          Transactions could not be loaded. <button type="button" onClick={() => refetch()} className="font-semibold underline">Try again</button>
        </div>
      ) : (
        <DataTable columns={columns} rows={data?.items || []} loading={isLoading} pagination={data?.pagination} onPageChange={setPage} emptyTitle="No transactions yet" emptyDescription="Company-reported events will appear here once attributed to your partnerships." />
      )}
    </div>
  );
}
