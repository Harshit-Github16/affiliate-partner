'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  Activity,
  ArrowUpRight,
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
                label: 'Total Earnings', description: 'Sum of pending, available and paid commission credits shown on this dashboard. Amounts in payout processing are excluded.',
                value: formatCurrencyMinor(stats?.totalEarningsMinor),
                icon: DollarSign,
              },
              {
                label: 'Available Balance', description: 'Commission currently available for a payout request. It does not mean the company has paid you.',
                value: formatCurrencyMinor(stats?.availableBalanceMinor),
                icon: Wallet,
              },
              {
                label: 'Pending Earnings', description: 'Commission credits awaiting approval or release, including rewards locked for order review.',
                value: formatCurrencyMinor(stats?.pendingEarningsMinor),
                icon: Clock,
              },
              {
                label: 'Active Partnerships', description: 'Number of your company partnerships currently marked active.',
                value: stats?.activePartnerships ?? 0,
                icon: Briefcase,
              },
            ],
            [
              { label: 'Total Referrals', description: 'Number of customer records attributed to you or linked to your conversion events.', value: stats?.totalReferrals ?? 0, icon: Users },
              {
                label: 'Successful Conversions', description: 'Number of purchase and renewal events reported as paid by companies. This does not independently confirm gateway payment.',
                value: stats?.successfulConversions ?? 0,
                icon: CheckCircle2,
              },
              {
                label: 'Conversion Rate', description: 'Paid purchase and renewal events divided by total referrals, multiplied by 100. Repeat purchases can make this exceed 100%.',
                value: `${stats?.conversionRate ?? 0}%`,
                icon: Percent,
              },
              {
                label: 'Paid Out', description: 'Commission credits marked paid in the ledger. A manual payment record is not independent provider confirmation.',
                value: formatCurrencyMinor(stats?.paidEarningsMinor),
                icon: Activity,
              },
            ],
          ]}
        />
      )}

      <section className="overflow-hidden rounded-xl border border-[#dce4d8] bg-white shadow-[0_8px_28px_rgba(28,48,37,.04)]">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-6">
          <div>
            <h2 className="text-base font-semibold tracking-[-0.02em] text-[#1c3025]">Recent referred customers</h2>
            <p className="mt-1 text-xs leading-5 text-[#758278]">Customers attributed to your links and promo codes.</p>
          </div>
          <Link href="/affiliate/customers" className="inline-flex items-center gap-1.5 rounded-md border border-[#dbe6d7] bg-[#f8faf6] px-3 py-2 text-xs font-semibold text-[#496a3f] transition hover:border-[#b5cbae] hover:bg-[#eff5ec]">View all customers <ArrowUpRight className="h-3.5 w-3.5" /></Link>
        </div>
        {isLoading ? <div className="px-6 pb-6"><Skeleton className="h-20 w-full" /></div> : !(data?.recentCustomers?.length) ? (
          <div className="border-t border-[#e7ede4] px-6 py-12 text-center"><p className="text-sm font-medium text-[#405346]">No referred customers yet</p><p className="mt-1 text-xs text-[#819083]">Your recent referrals will appear here.</p></div>
        ) : (
          <div className="overflow-x-auto border-t border-[#e7ede4]">
            <table className="w-full min-w-[1120px] text-left text-xs">
              <thead className="bg-[#f5f8f3] text-[10px] font-semibold uppercase tracking-[0.08em] text-[#718274]">
                <tr>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-4 py-4">Company</th>
                  <th className="px-4 py-4">Code</th>
                  <th className="px-4 py-4">Plan</th>
                  <th className="whitespace-nowrap px-4 py-4">Plan Price</th>
                  <th className="px-4 py-4">Discount</th>
                  <th className="whitespace-nowrap px-4 py-4">Payable Amount</th>
                  <th className="px-4 py-4">Purchases</th>
                  <th className="px-4 py-4">Attributed</th>
                </tr>
              </thead>
              <tbody>
                {data.recentCustomers.map((customer) => {
                  const lp = customer.latestPurchase;
                  const cp = customer.identitySource === 'server_asserted' ? customer.currentPlan : null;
                  const currency =
                    lp?.currency ||
                    cp?.currency ||
                    customer.companyId?.settings?.defaultCurrency ||
                    'INR';
                  const planPriceMinor = lp?.originalPriceMinor ?? cp?.originalPriceMinor ?? null;
                  const discountMinor = lp?.discountMinor ?? cp?.discountMinor ?? null;
                  const payableMinor = lp ? lp.amountMinor : cp?.payableAmountMinor ?? null;

                  return (
                    <tr key={customer._id} className="border-t border-[#e9eee7] text-[#405346] transition-colors hover:bg-[#fafcf9]">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-[#263b2d]">{customer.name || customer.externalCustomerId}</p>
                        {customer.email && <p className="mt-1 text-[#819083]">{customer.email}</p>}
                        {customer.identitySource !== 'server_asserted' && <p className="mt-1 text-[#8b7247]">Awaiting company verification</p>}
                      </td>
                      <td className="px-4 py-4">{customer.companyId?.name || '—'}</td>
                      <td className="px-4 py-4"><span className="inline-flex rounded-md border border-[#dbe7d7] bg-[#f4f8f1] px-2 py-1 font-mono text-[11px] font-medium text-[#496a3f]">{customer.referralCode || '—'}</span></td>
                      <td className="max-w-[260px] px-4 py-4">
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
                      <td className="whitespace-nowrap px-4 py-4 tabular-nums text-slate-700">
                        {planPriceMinor == null ? '—' : formatCurrencyMinor(planPriceMinor, currency)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 tabular-nums text-[#527647]">
                        {discountMinor == null ? '—' : formatCurrencyMinor(discountMinor, currency)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-semibold tabular-nums text-slate-900">
                        {payableMinor == null ? '—' : formatCurrencyMinor(payableMinor, currency)}
                      </td>
                      <td className="px-4 py-4"><span className="inline-flex min-w-7 justify-center rounded-md bg-[#f1f5ee] px-2 py-1 font-medium text-[#496252]">{customer.totalConversions || 0}</span></td>
                      <td className="whitespace-nowrap px-4 py-4 text-[#758278]">{formatDateTime(customer.attributedAt)}</td>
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
