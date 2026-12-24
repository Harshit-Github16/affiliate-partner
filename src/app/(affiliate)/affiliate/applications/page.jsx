'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { formatDate } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/ui';

export default function AffiliateApplicationsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['affiliate', 'applications', page],
    queryFn: () => apiRequest(`/api/affiliates/applications?page=${page}&limit=20`), });

  const columns = [
    { key: 'company', header: 'Company', render: (a) => a.companyId?.name || '—' },
    { key: 'category', header: 'Category', render: (a) => a.companyId?.category || '—' },
    { key: 'channels', header: 'Channels', render: (a) => a.promotionalChannels || '—' },
    { key: 'status', header: 'Status', render: (a) => <StatusBadge status={a.status} /> },
    { key: 'rejectionReason', header: 'Notes', render: (a) => a.rejectionReason || '—' },
    { key: 'createdAt', header: 'Applied', render: (a) => formatDate(a.createdAt) },
    { key: 'next', header: 'Next step', render: (a) => a.status === 'approved' ? <Link className="font-semibold text-emerald-800 underline" href="/affiliate/referral-links">View referral link</Link> : a.status === 'pending' ? 'Awaiting company review' : '—' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">My Applications</h1>
        <p className="text-xs text-slate-500">Status of your brand partnership applications.</p>
      </div>
      {isError ? <div role="alert" className="text-sm text-red-700">Applications could not be loaded. <button type="button" className="underline" onClick={() => refetch()}>Try again</button></div> : <DataTable
        columns={columns}
        rows={data?.items || []}
        loading={isLoading}
        pagination={data?.pagination}
        onPageChange={setPage}
      />}
    </div>
  );
}
