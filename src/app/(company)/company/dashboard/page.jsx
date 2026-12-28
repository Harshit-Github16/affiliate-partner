'use client';

import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  CheckCircle2,
  DollarSign,
  Inbox,
  Percent,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { formatCurrencyMinor, formatDateTime } from '@/utils/format';
import { Card, MetricStrip, Skeleton, StatusBadge } from '@/components/ui';
import { ComparisonBarChart, TrendAreaChart } from '@/components/charts/AnalyticsCharts';

export default function CompanyDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['company', 'dashboard'],
    queryFn: () => apiRequest('/api/companies/dashboard'), });

  const { data: analytics } = useQuery({
    queryKey: ['company', 'analytics'],
    queryFn: () => apiRequest('/api/companies/analytics'), });

  const stats = data?.stats;
  const currency = data?.company?.settings?.defaultCurrency || 'INR';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
          {data?.company?.name || 'Company'} Overview
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Real-time affiliate acquisition, referred customers, conversions, and commission obligations.
        </p>
      </div>

      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : (
        <MetricStrip
          columns={5}
          rows={[
            [
              { label: 'Total Affiliates', description: 'All affiliate partnerships associated with this company, across all partnership statuses.', value: stats?.totalAffiliates ?? 0, icon: Users },
              { label: 'Active Affiliates', description: 'Affiliate partnerships currently marked active for this company.', value: stats?.activeAffiliates ?? 0, icon: CheckCircle2 },
              { label: 'Pending Applications', description: 'Partner applications awaiting a decision from your company.', value: stats?.pendingApplications ?? 0, icon: Inbox },
              { label: 'Customers Referred', description: 'Customer records attributed to this company through partner tracking.', value: stats?.totalCustomers ?? 0, icon: UserCheck },
              { label: 'Total Conversions', description: 'Purchase and renewal events reported as paid by your company. These are not independently verified with a payment provider.', value: stats?.totalConversions ?? 0, icon: Activity },
            ],
            [
              { label: 'Conversion Rate', description: 'Paid purchase and renewal events divided by referred customers, or tracked clicks if no customers exist. Repeat purchases can take this above 100%.', value: `${stats?.conversionRate ?? 0}%`, icon: TrendingUp },
              {
                label: 'Total Commission', description: 'Sum of commission credits in pending, approved, available, processing and paid statuses.',
                value: formatCurrencyMinor(stats?.totalCommissionMinor, currency),
                icon: DollarSign,
              },
              {
                label: 'Pending Commission', description: 'Commission credits awaiting release or approval, including rewards locked for order review.',
                value: formatCurrencyMinor(stats?.pendingCommissionMinor, currency),
                icon: Percent,
              },
              {
                label: 'Approved / Available', description: 'Commission credits in approved or available status. Payment to the partner may still be pending.',
                value: formatCurrencyMinor(stats?.approvedCommissionMinor, currency),
                icon: CheckCircle2,
              },
              {
                label: 'Paid Commission', description: 'Commission credits marked paid in the ledger. A manual payment record is not independent provider confirmation.',
                value: formatCurrencyMinor(stats?.paidCommissionMinor, currency),
                icon: DollarSign,
              },
            ],
          ]}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <TrendAreaChart
          title="Monthly Tracked Revenue"
          subtitle="Verified revenue attributed to affiliate partnerships"
          data={data?.charts?.monthlyPerformance || []}
          xKey="month"
          yKey="revenueMinor"
          valueFormatter={(v) => formatCurrencyMinor(v, currency)}
        />
        <ComparisonBarChart
          title="Monthly Conversions"
          subtitle="Completed conversion events by month"
          data={data?.charts?.monthlyPerformance || []}
          xKey="month"
          yKey="conversions"
        />
        <TrendAreaChart
          title="30-Day Conversion Revenue"
          subtitle="Daily conversion revenue velocity over the last 30 days"
          data={analytics?.dailyTrend || []}
          xKey="date"
          yKey="revenueMinor"
          valueFormatter={(v) => formatCurrencyMinor(v, currency)}
        />
        <ComparisonBarChart
          title="Top Performing Affiliates"
          subtitle="Highest revenue-generating affiliate partners"
          data={analytics?.topAffiliates || []}
          xKey="name"
          yKey="revenueMinor"
          valueFormatter={(v) => formatCurrencyMinor(v, currency)}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-950">Event Type Breakdown</h3>
          </div>
          {(analytics?.byEventType || []).length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              No conversion events recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {analytics.byEventType.map((ev) => (
                <div key={ev._id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-medium uppercase tracking-wider text-slate-800">
                      {ev._id}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {ev.count} {ev.count === 1 ? 'event' : 'events'}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums text-slate-950">
                    {formatCurrencyMinor(ev.amountMinor, currency)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-950">Recent Conversions</h3>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {(data?.recentConversions || []).length === 0 ? (
              <p className="py-6 text-center text-slate-500">No conversions tracked yet.</p>
            ) : (
              data.recentConversions.map((c) => (
                <div key={c._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono font-medium text-slate-800">{c.eventId}</span>
                    <span className="text-slate-500">via {c.referralCode}</span>
                    {(c.plan?.name || c.plan?.id) && (
                      <span className="text-slate-600">· {c.plan?.name || c.plan?.id}</span>
                    )}
                    <StatusBadge status={c.paymentStatus} />
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    {c.originalPriceMinor != null && (
                      <span className="text-[11px] text-slate-500">
                        Price: {formatCurrencyMinor(c.originalPriceMinor, c.currency)}
                      </span>
                    )}
                    {c.discountMinor != null && (
                      <span className="text-[11px] text-emerald-700">
                        Discount: {formatCurrencyMinor(c.discountMinor, c.currency)}
                      </span>
                    )}
                    <span className="font-semibold tabular-nums text-slate-950">
                      {formatCurrencyMinor(c.amountMinor, c.currency)}
                    </span>
                    <span className="text-slate-400">{formatDateTime(c.occurredAt)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
