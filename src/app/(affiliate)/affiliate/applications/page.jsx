'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { formatDate } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/ui';

export default function AffiliateApplicationsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ['affiliate', 'applications', page],
    queryFn: () => apiRequest(`/api/affiliates/applications?page=${page}&limit=20`), });

  const columns = [
    { key: 'company', header: 'Company', render: (a) => a.companyId?.name || '—' },
    { key: 'category', header: 'Category', render: (a) => a.companyId?.category || '—' },
    { key: 'channels', header: 'Channels', render: (a) => a.promotionalChannels || '—' },
    { key: 'status', header: 'Status', render: (a) => <StatusBadge status={a.status} /> },
    { key: 'rejectionReason', header: 'Notes', render: (a) => a.rejectionReason || '—' },
    { key: 'createdAt', header: 'Applied', render: (a) => formatDate(a.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">My Applications</h1>
        <p className="text-xs text-slate-500">Status of your brand partnership applications.</p>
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
