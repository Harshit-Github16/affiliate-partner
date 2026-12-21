'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { formatCurrencyMinor, formatDate } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import { Button, Modal, StatusBadge } from '@/components/ui';

export default function AdminAffiliatesPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'affiliates', page, search, status],
    queryFn: () =>
      apiRequest( `/api/admin/affiliates?page=${page}&limit=15&search=${encodeURIComponent(search)}&status=${status}`
      ), });

  const { data: detailData } = useQuery({
    queryKey: ['admin', 'affiliate', selectedId],
    queryFn: () => apiRequest(`/api/admin/affiliates/${selectedId}`),
    enabled: Boolean(selectedId), });

  async function toggleStatus(aff, nextStatus) {
    try {
      await apiRequest(`/api/admin/affiliates/${aff._id}`, {
        method: 'PATCH',
        body: {
          status: nextStatus,
          fraudNotes: nextStatus === 'suspended' ? 'Suspended by Super Admin review' : '', }, });
      queryClient.invalidateQueries({ queryKey: ['admin', 'affiliates'] });
      toast(`Affiliate ${nextStatus}`); } catch (err) {
      toast(err.message, 'error'); } }

  const columns = [
    {
      key: 'name',
      header: 'Affiliate',
      render: (a) => (
        <div>
          <p className="font-medium">{a.name}</p>
          <p className="text-[11px] text-slate-400">{a.email}</p>
        </div>
      ), },
    {
      key: 'type',
      header: 'Type',
      render: (a) => <span className="capitalize">{a.profile?.affiliateType || 'affiliate'}</span>, },
    {
      key: 'category',
      header: 'Category',
      render: (a) => a.profile?.category || 'General', },
    { key: 'partnershipsCount', header: 'Partnerships' },
    {
      key: 'totalEarningsMinor',
      header: 'Total Earnings',
      render: (a) => formatCurrencyMinor(a.totalEarningsMinor), },
    {
      key: 'status',
      header: 'Status',
      render: (a) => <StatusBadge status={a.status} />, },
    {
      key: 'createdAt',
      header: 'Joined',
      render: (a) => formatDate(a.createdAt), },
    {
      key: 'actions',
      header: 'Actions',
      render: (a) => (
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setSelectedId(a._id)}>
            Inspect
          </Button>
          {a.status === 'suspended' ? (
            <Button size="sm" onClick={() => toggleStatus(a, 'active')}>
              Activate
            </Button>
          ) : (
            <Button size="sm" variant="danger" onClick={() => toggleStatus(a, 'suspended')}>
              Suspend
            </Button>
          )}
        </div>
      ), },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Affiliates & Influencers</h1>
        <p className="text-xs text-slate-500">
          Review partner profiles, cross-company partnerships, earnings, and fraud flags.
        </p>
      </div>

      <DataTable
        columns={columns}
        rows={data?.items || []}
        loading={isLoading}
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1); }}
        searchPlaceholder="Search affiliates by name or email..."
        statusFilter={status}
        onStatusFilterChange={(val) => {
          setStatus(val);
          setPage(1); }}
        statusOptions={[
          { value: 'active', label: 'Active' },
          { value: 'suspended', label: 'Suspended' },
          { value: 'pending_verification', label: 'Pending Verification' },
          { value: 'pending_invite', label: 'Pending Invite' },
        ]}
        pagination={data?.pagination}
        onPageChange={setPage}
      />

      <Modal
        open={Boolean(selectedId)}
        onClose={() => setSelectedId(null)}
        title={detailData?.user?.name || 'Affiliate Profile'}
        size="lg"
      >
        {detailData ? (
          <div className="space-y-4 text-xs">
            <div className="grid gap-2 sm:grid-cols-2 rounded-lg bg-slate-50 p-3 ">
              <p><strong>Email:</strong> {detailData.user.email}</p>
              <p><strong>Type:</strong> {detailData.profile?.affiliateType}</p>
              <p><strong>Website:</strong> {detailData.profile?.website || '—'}</p>
              <p><strong>Referred Customers:</strong> {detailData.customersCount}</p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Partnerships ({detailData.partnerships?.length || 0})</h4>
              <div className="space-y-1.5">
                {(detailData.partnerships || []).map((p) => (
                  <div key={p._id} className="flex items-center justify-between rounded border border-slate-200 px-3 py-2 ">
                    <span>{p.companyId?.name}</span>
                    <StatusBadge status={p.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500">Loading affiliate details...</p>
        )}
      </Modal>
    </div>
  );
}
