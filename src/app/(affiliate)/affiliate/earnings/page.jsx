'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { formatCurrencyMinor, formatDateTime } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import { Button, Card, StatusBadge } from '@/components/ui';

export default function AffiliateEarningsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [requestingCompanyId, setRequestingCompanyId] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['affiliate', 'earnings', page, status],
    queryFn: () => apiRequest(`/api/affiliates/earnings?page=${page}&limit=20&status=${status}`), });

  async function requestPayout(companyId) {
    setRequestingCompanyId(companyId);
    try {
      await apiRequest('/api/affiliates/payouts', {
        method: 'POST',
        body: { companyId }, });
      toast('Payout request submitted!');
      queryClient.invalidateQueries({ queryKey: ['affiliate', 'earnings'] });
      queryClient.invalidateQueries({ queryKey: ['affiliate', 'payouts'] }); } catch (err) {
      toast(err.message, 'error'); } finally {
      setRequestingCompanyId(null); } }

  const columns = [
    { key: 'company', header: 'Company', render: (e) => e.companyId?.name || '—' },
    { key: 'entryType', header: 'Type', render: (e) => <span className="capitalize">{e.entryType.replace(/_/g, ' ')}</span> },
    { key: 'conversion', header: 'Event', render: (e) => e.conversionId?.eventId || '—' },
    {
      key: 'amountMinor',
      header: 'Amount',
      render: (e) => (
        <span className={e.direction === 'debit' ? 'text-red-600 font-semibold' : 'font-semibold'}>
          {e.direction === 'debit' ? '-' : '+'}
          {formatCurrencyMinor(e.amountMinor, e.currency)}
        </span>
      ), },
    { key: 'status', header: 'Status', render: (e) => e.status === 'pending' && e.ruleSnapshot?.requiresOrderVerification ? <span className="text-amber-700">Locked · Order verification pending</span> : e.status === 'available' && e.direction === 'credit' ? <span className="text-green-700">Approved · Payment pending</span> : <StatusBadge status={e.status} /> },
    { key: 'createdAt', header: 'Recorded', render: (e) => formatDateTime(e.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Commission Earnings</h1>
        <p className="text-xs text-slate-500">
          Available balances by company and immutable commission ledger history.
        </p>
      </div>

      {(data?.availableByCompany || []).length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.availableByCompany.map((b) => (
            <Card key={b.companyId} className="p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500">{b.companyName}</p>
                <p className="mt-1 text-lg font-semibold">
                  {formatCurrencyMinor(b.availableMinor, b.currency)}
                </p>
                <p className="text-[11px] text-slate-400">
                  Min threshold: {formatCurrencyMinor(b.minPayoutMinor, b.currency)}
                </p>
              </div>
              <Button
                size="sm"
                loading={requestingCompanyId === b.companyId}
                disabled={b.availableMinor < b.minPayoutMinor}
                onClick={() => requestPayout(b.companyId)}
              >
                Request Payout
              </Button>
            </Card>
          ))}
        </div>
      )}

      <DataTable
        columns={columns}
        rows={data?.items || []}
        loading={isLoading}
        statusFilter={status}
        onStatusFilterChange={(v) => {
          setStatus(v);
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
