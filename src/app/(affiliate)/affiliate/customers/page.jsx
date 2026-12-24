'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { formatCurrencyMinor, formatDateTime } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import { Badge } from '@/components/ui';

export default function AffiliateCustomersPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ['affiliate', 'customers', page],
    queryFn: () => apiRequest(`/api/affiliates/customers?page=${page}&limit=20`), });

  const columns = [
    { key: 'company', header: 'Company', render: (c) => c.companyId?.name || '—' },
    { key: 'name', header: 'Customer', render: (c) => <div>{c.name || '—'}{c.identitySource !== 'server_asserted' && <p className="mt-1 text-xs text-[#8b7247]">Awaiting company verification</p>}</div> },
    { key: 'email', header: 'Email', render: (c) => c.email || '—' },
    { key: 'externalCustomerId', header: 'Customer Ref', render: (c) => <span className="font-mono">{c.externalCustomerId}</span> },
    { key: 'referralCode', header: 'Code Used', render: (c) => <Badge tone="indigo">{c.referralCode}</Badge> },
    { key: 'attributionSource', header: 'Source', render: (c) => <span className="capitalize">{c.attributionSource.replace('_', ' ')}</span> },
    { key: 'totalConversions', header: 'Conversions' },
    {
      key: 'latestPurchase',
      header: 'Plan',
      render: (c) => c.latestPurchase ? (
        <div className="min-w-36">
          <div className="font-medium text-slate-900">{c.latestPurchase.plan?.name || c.latestPurchase.plan?.id || 'Plan details unavailable'}</div>
          <div className="text-xs text-slate-500">
            {[c.latestPurchase.plan?.id, c.latestPurchase.plan?.billingCycle].filter(Boolean).join(' · ') || formatDateTime(c.latestPurchase.occurredAt)}
          </div>
        </div>
      ) : c.identitySource === 'server_asserted' && c.currentPlan?.name ? (
        <div>
          <div className="font-medium text-slate-900">{c.currentPlan.name}</div>
          <div className="text-xs text-slate-500">{c.currentPlan.billingCycle || 'Current plan · synced from company'}</div>
          {c.currentPlan.endsAt && <div className="text-xs text-slate-500">Ends {formatDateTime(c.currentPlan.endsAt)}</div>}
        </div>
      ) : <span className="text-slate-500">No plan details</span>,
    },
    {
      key: 'planPrice',
      header: 'Plan Price',
      render: (c) => {
        const val = c.latestPurchase?.originalPriceMinor ?? (c.identitySource === 'server_asserted' ? c.currentPlan?.originalPriceMinor : null) ?? null;
        const curr = c.latestPurchase?.currency || c.currentPlan?.currency || c.companyId?.settings?.defaultCurrency;
        return val == null ? '—' : formatCurrencyMinor(val, curr);
      },
    },
    {
      key: 'discount',
      header: 'Discount',
      render: (c) => {
        const val = c.latestPurchase?.discountMinor ?? (c.identitySource === 'server_asserted' ? c.currentPlan?.discountMinor : null) ?? null;
        const curr = c.latestPurchase?.currency || c.currentPlan?.currency || c.companyId?.settings?.defaultCurrency;
        return val == null ? '—' : <span className="text-emerald-700">{formatCurrencyMinor(val, curr)}</span>;
      },
    },
    {
      key: 'payableAmount',
      header: 'Payable Amount',
      render: (c) => {
        const val = c.latestPurchase ? c.latestPurchase.amountMinor : (c.identitySource === 'server_asserted' ? c.currentPlan?.payableAmountMinor ?? null : null);
        const curr = c.latestPurchase?.currency || c.currentPlan?.currency || c.companyId?.settings?.defaultCurrency;
        return val == null ? '—' : <span className="font-semibold text-slate-900">{formatCurrencyMinor(val, curr)}</span>;
      },
    },
    {
      key: 'totalRevenueMinor',
      header: 'Customer Revenue',
      render: (c) => formatCurrencyMinor(c.totalRevenueMinor, c.companyId?.settings?.defaultCurrency), },
    { key: 'attributedAt', header: 'Attributed', render: (c) => formatDateTime(c.attributedAt) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">My Referred Customers</h1>
        <p className="text-xs text-slate-500">Customers attributed to your referral links and promo codes.</p>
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
