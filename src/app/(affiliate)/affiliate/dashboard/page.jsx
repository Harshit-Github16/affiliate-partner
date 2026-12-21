'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  Activity,
  Briefcase,
  CheckCircle2,
  Clock,
  DollarSign,
  Percent,
  Users,
  Wallet,
} from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { formatCurrencyMinor, formatDateTime } from '@/utils/format';
import { ComparisonBarChart, TrendAreaChart } from '@/components/charts/AnalyticsCharts';
import { MetricStrip, Skeleton } from '@/components/ui';

export default function AffiliateDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['affiliate', 'dashboard'],
    queryFn: () => apiRequest('/api/affiliates/dashboard'), });

  const stats = data?.stats;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Partner Overview</h1>
        <p className="mt-1 text-xs text-slate-500">
          Track your multi-company referrals, conversions, and available commission balance.
        </p>
      </div>

      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : (
        <MetricStrip
          columns={4}
          rows={[
            [
              {
                label: 'Total Earnings',
                value: formatCurrencyMinor(stats?.totalEarningsMinor),
                icon: DollarSign,
              },
              {
                label: 'Available Balance',
                value: formatCurrencyMinor(stats?.availableBalanceMinor),
                icon: Wallet,
              },
              {
                label: 'Pending Earnings',
                value: formatCurrencyMinor(stats?.pendingEarningsMinor),
                icon: Clock,
              },
              {
                label: 'Active Partnerships',
                value: stats?.activePartnerships ?? 0,
                icon: Briefcase,
              },
            ],
            [
              { label: 'Total Referrals', value: stats?.totalReferrals ?? 0, icon: Users },
              {
                label: 'Successful Conversions',
                value: stats?.successfulConversions ?? 0,
                icon: CheckCircle2,
              },
              {
                label: 'Conversion Rate',
                value: `${stats?.conversionRate ?? 0}%`,
                icon: Percent,
              },
              {
                label: 'Paid Out',
                value: formatCurrencyMinor(stats?.paidEarningsMinor),
                icon: Activity,
              },
            ],
          ]}
        />
      )}

      <section className="rounded-2xl border border-[#3a4241] bg-[#273332] p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Recent referred customers</h2>
            <p className="mt-1 text-xs text-slate-500">Customers attributed to your links and promo codes.</p>
          </div>
          <Link href="/affiliate/customers" className="text-xs font-medium text-white/85 hover:text-white hover:underline">View all customers</Link>
        </div>
        {isLoading ? <Skeleton className="mt-4 h-16 w-full" /> : !(data?.recentCustomers?.length) ? (
          <p className="py-8 text-center text-xs text-slate-500">No referred customers yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-500">
                <tr>
                  <th className="pb-3 pr-4">Customer</th>
                  <th className="pb-3 pr-4">Company</th>
                  <th className="pb-3 pr-4">Code</th>
                  <th className="pb-3 pr-4">Plan</th>
                  <th className="pb-3 pr-4">Plan Price</th>
                  <th className="pb-3 pr-4">Discount</th>
                  <th className="pb-3 pr-4">Payable Amount</th>
                  <th className="pb-3 pr-4">Purchases</th>
                  <th className="pb-3">Attributed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentCustomers.map((customer) => {
                  const lp = customer.latestPurchase;
                  const cp = customer.currentPlan;
                  const currency =
                    lp?.currency ||
                    cp?.currency ||
                    customer.companyId?.settings?.defaultCurrency ||
                    'INR';
                  const planPriceMinor = lp?.originalPriceMinor ?? cp?.originalPriceMinor ?? null;
                  const discountMinor = lp?.discountMinor ?? cp?.discountMinor ?? null;
                  const payableMinor = lp ? lp.amountMinor : cp?.payableAmountMinor ?? null;

                  return (
                    <tr key={customer._id}>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-900">{customer.name || customer.externalCustomerId}</p>
                        {customer.email && <p className="mt-1 text-slate-500">{customer.email}</p>}
                      </td>
                      <td className="py-3 pr-4">{customer.companyId?.name || '—'}</td>
                      <td className="py-3 pr-4 font-mono">{customer.referralCode}</td>
                      <td className="py-3 pr-4">
                        {lp ? (
                          <>
                            <p className="font-medium text-slate-900">
                              {lp.plan?.name || lp.plan?.id || 'Plan details unavailable'}
                            </p>
                            <p className="mt-1 text-slate-500">
                              {lp.plan?.billingCycle || `Purchased ${formatDateTime(lp.occurredAt)}`}
                            </p>
                          </>
                        ) : cp?.name ? (
                          <>
                            <p className="font-medium text-slate-900">{cp.name}</p>
                            <p className="mt-1 text-slate-500">
                              {cp.billingCycle || 'Current plan · synced from company'}
                            </p>
                            {cp.endsAt && (
                              <p className="mt-1 text-slate-500">Ends {formatDateTime(cp.endsAt)}</p>
                            )}
                          </>
                        ) : (
                          <span className="text-slate-500">No plan details</span>
                        )}
                      </td>
                      <td className="py-3 pr-4 tabular-nums text-slate-700">
                        {planPriceMinor == null ? '—' : formatCurrencyMinor(planPriceMinor, currency)}
                      </td>
                      <td className="py-3 pr-4 tabular-nums text-emerald-700">
                        {discountMinor == null ? '—' : formatCurrencyMinor(discountMinor, currency)}
                      </td>
                      <td className="py-3 pr-4 font-semibold tabular-nums text-slate-900">
                        {payableMinor == null ? '—' : formatCurrencyMinor(payableMinor, currency)}
                      </td>
                      <td className="py-3 pr-4">{customer.totalConversions || 0}</td>
                      <td className="py-3">{formatDateTime(customer.attributedAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <TrendAreaChart
          title="Earnings Over Time"
          subtitle="Approved & pending commission earnings by month"
          data={data?.charts?.earningsOverTime || []}
          xKey="month"
          yKey="earningsMinor"
          valueFormatter={(v) => formatCurrencyMinor(v)}
        />
        <TrendAreaChart
          title="Referrals Over Time"
          subtitle="Monthly attributed customer signups"
          data={data?.charts?.referralsOverTime || []}
          xKey="month"
          yKey="referrals"
          color="#04395e"
        />
        <ComparisonBarChart
          title="Company-wise Performance"
          subtitle="Earnings generated per brand partnership"
          data={data?.charts?.companyPerformance || []}
          xKey="companyName"
          yKey="earningsMinor"
          valueFormatter={(v) => formatCurrencyMinor(v)}
        />
        <ComparisonBarChart
          title="Conversion Breakdown by Event"
          subtitle="Purchases, renewals, and refunds across campaigns"
          data={data?.charts?.conversionBreakdown || []}
          xKey="eventType"
          yKey="count"
          color="#031d44"
        />
      </div>
    </div>
  );
}
