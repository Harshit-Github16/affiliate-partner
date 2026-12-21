'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { formatDateTime } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';

export default function AdminAuditLogsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'audit-logs', page, search],
    queryFn: () =>
      apiRequest(`/api/admin/audit-logs?page=${page}&limit=25&search=${encodeURIComponent(search)}`), });

  const columns = [
    { key: 'action', header: 'Action', render: (l) => <span className="font-mono font-medium">{l.action}</span> },
    { key: 'actor', header: 'Actor', render: (l) => l.actorUserId?.email || l.actorRole },
    { key: 'company', header: 'Company', render: (l) => l.companyId?.name || 'Platform' },
    { key: 'resourceType', header: 'Resource', render: (l) => `${l.resourceType} (${l.resourceId || '—'})` },
    { key: 'ipAddress', header: 'IP', render: (l) => l.ipAddress || '—' },
    { key: 'createdAt', header: 'Timestamp', render: (l) => formatDateTime(l.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Audit Logs</h1>
        <p className="text-xs text-slate-500">Immutable trail of security and administrative operations.</p>
      </div>
      <DataTable
        columns={columns}
        rows={data?.items || []}
        loading={isLoading}
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1); }}
        searchPlaceholder="Search action or resource..."
        pagination={data?.pagination}
        onPageChange={setPage}
      />
    </div>
  );
}
