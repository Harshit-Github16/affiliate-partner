'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { formatDateTime } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import { Badge, StatCard } from '@/components/ui';

export default function AdminIntegrationsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'integrations', page],
    queryFn: () => apiRequest(`/api/admin/integrations?page=${page}&limit=20`), });

  const columns = [
    { key: 'company', header: 'Company', render: (l) => l.companyId?.name || '—' },
    { key: 'direction', header: 'Type', render: (l) => <Badge tone="blue">{l.direction.toUpperCase()}</Badge> },
    { key: 'endpoint', header: 'Endpoint', render: (l) => <span className="font-mono">{l.endpoint}</span> },
    {
      key: 'statusCode',
      header: 'Status',
      render: (l) => (
        <span className={l.success ? 'text-emerald-600 font-semibold' : 'text-red-600 font-semibold'}>
          {l.statusCode}
        </span>
      ), },
    { key: 'latencyMs', header: 'Latency', render: (l) => `${l.latencyMs} ms` },
    { key: 'errorMessage', header: 'Notes', render: (l) => l.errorMessage || 'OK' },
    { key: 'createdAt', header: 'Timestamp', render: (l) => formatDateTime(l.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Platform Integrations</h1>
        <p className="text-xs text-slate-500">Monitor SDK and S2S webhook traffic across tenants.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Active Company API Keys" value={data?.activeKeysCount ?? 0} />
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
