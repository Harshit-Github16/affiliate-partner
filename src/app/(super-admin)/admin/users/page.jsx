'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { formatDateTime } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import { Badge, StatusBadge } from '@/components/ui';

export default function AdminUsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'users', page, search, status],
    queryFn: () =>
      apiRequest( `/api/admin/users?page=${page}&limit=20&search=${encodeURIComponent(search)}&status=${status}`
      ), });

  const columns = [
    {
      key: 'name',
      header: 'User',
      render: (u) => (
        <div>
          <p className="font-medium">{u.name}</p>
          <p className="text-[11px] text-slate-400">{u.email}</p>
        </div>
      ), },
    {
      key: 'role',
      header: 'Role',
      render: (u) => <Badge tone="indigo">{u.role.replace('_', ' ')}</Badge>, },
    {
      key: 'company',
      header: 'Company',
      render: (u) => u.companyId?.name || '—', },
    {
      key: 'status',
      header: 'Status',
      render: (u) => <StatusBadge status={u.status} />, },
    {
      key: 'lastLoginAt',
      header: 'Last Login',
      render: (u) => formatDateTime(u.lastLoginAt), },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Platform Users</h1>
        <p className="text-xs text-slate-500">All Super Admins, Company Admins, and Affiliates.</p>
      </div>
      <DataTable
        columns={columns}
        rows={data?.items || []}
        loading={isLoading}
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1); }}
        statusFilter={status}
        onStatusFilterChange={(val) => {
          setStatus(val);
          setPage(1); }}
        statusOptions={[
          { value: 'active', label: 'Active' },
          { value: 'suspended', label: 'Suspended' },
          { value: 'pending_verification', label: 'Pending Verification' },
        ]}
        pagination={data?.pagination}
        onPageChange={setPage}
      />
    </div>
  );
}
