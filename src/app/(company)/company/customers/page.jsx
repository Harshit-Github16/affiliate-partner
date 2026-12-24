'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { formatCurrencyMinor, formatDateTime } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import { Badge } from '@/components/ui';

export default function CompanyCustomersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['company', 'customers', page, search],
    queryFn: () =>
      apiRequest(`/api/companies/customers?page=${page}&limit=20&search=${encodeURIComponent(search)}`), });

  const columns = [
    { key: 'externalCustomerId', header: 'Customer ID', render: (c) => <span className="font-mono">{c.externalCustomerId}</span> },
    { key: 'email', header: 'Email / Name', render: (c) => <div>{c.email || c.name || '—'}{c.identitySource !== 'server_asserted' && <p className="mt-1 text-xs text-[#8b7247]">Awaiting company verification</p>}</div> },
    { key: 'affiliate', header: 'Referred By', render: (c) => c.affiliateUserId?.name || '—' },
    { key: 'referralCode', header: 'Code', render: (c) => <Badge tone="indigo">{c.referralCode}</Badge> },
    { key: 'attributionSource', header: 'Source', render: (c) => <span className="capitalize">{c.attributionSource.replace('_', ' ')}</span> },
    {
      key: 'currentPlan',
      header: 'Plan',
      render: (c) => c.latestPurchase?.plan?.name || c.currentPlan?.name || '—',
    },
    {
      key: 'planPrice',
      header: 'Plan Price',
      render: (c) => {
        const val = c.latestPurchase?.originalPriceMinor ?? c.currentPlan?.originalPriceMinor ?? null;
        const curr = c.latestPurchase?.currency || c.currentPlan?.currency || c.defaultCurrency;
        return val == null ? '—' : formatCurrencyMinor(val, curr);
      },
    },
    {
      key: 'discount',
      header: 'Discount',
      render: (c) => {
        const val = c.latestPurchase?.discountMinor ?? c.currentPlan?.discountMinor ?? null;
        const curr = c.latestPurchase?.currency || c.currentPlan?.currency || c.defaultCurrency;
        return val == null ? '—' : formatCurrencyMinor(val, curr);
      },
    },
    {
      key: 'payableAmount',
      header: 'Payable Amount',
      render: (c) => {
        const val = c.latestPurchase ? c.latestPurchase.amountMinor : (c.currentPlan?.payableAmountMinor ?? null);
        const curr = c.latestPurchase?.currency || c.currentPlan?.currency || c.defaultCurrency;
        return val == null ? '—' : <span className="font-semibold">{formatCurrencyMinor(val, curr)}</span>;
      },
    },
    { key: 'totalConversions', header: 'Conversions' },
    { key: 'totalRevenueMinor', header: 'Revenue', render: (c) => formatCurrencyMinor(c.totalRevenueMinor) },
    { key: 'attributedAt', header: 'Attributed', render: (c) => formatDateTime(c.attributedAt) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Referred Customers</h1>
        <p className="text-xs text-slate-500">Customers attributed via referral links or promo codes.</p>
      </div>
      <DataTable
        columns={columns}
        rows={data?.items || []}
        loading={isLoading}
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1); }}
        searchPlaceholder="Search customer ID or code..."
        pagination={data?.pagination}
        onPageChange={setPage}
      />
    </div>
  );
}
