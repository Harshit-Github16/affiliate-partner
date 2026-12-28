'use client';

import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  Building2,
  CheckCircle2,
  DollarSign,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { formatCurrencyMinor } from '@/utils/format';
import { MetricStrip, Skeleton } from '@/components/ui';
import { ComparisonBarChart, TrendAreaChart } from '@/components/charts/AnalyticsCharts';

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => apiRequest('/api/admin/dashboard'), });

  const stats = data?.stats;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
            Platform Overview
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Global performance across all registered companies, affiliates, conversions, and payouts.
          </p>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : (
        <MetricStrip
          columns={5}
          rows={[
            [
              { label: 'Total Companies', description: 'All company records on the platform, including active and suspended companies.', value: stats?.totalCompanies ?? 0, icon: Building2 },
              { label: 'Active Companies', description: 'Company records currently marked active.', value: stats?.activeCompanies ?? 0, icon: CheckCircle2 },
              { label: 'Suspended Companies', description: 'Company records currently marked suspended.', value: stats?.suspendedCompanies ?? 0, icon: ShieldAlert },
              { label: 'Total Affiliates', description: 'All user accounts with the affiliate role, regardless of status.', value: stats?.totalAffiliates ?? 0, icon: Users },
              { label: 'Total Influencers', description: 'Affiliate profiles classified as influencer or creator.', value: stats?.totalInfluencers ?? 0, icon: Sparkles },
            ],
            [
              { label: 'Total Customers', description: 'All customer records tracked across companies.', value: stats?.totalCustomers ?? 0, icon: UserCheck },
              { label: 'Total Conversions', description: 'Purchase and renewal events reported as paid across companies. Company reports are not independent gateway verification.', value: stats?.totalConversions ?? 0, icon: Activity },
              {
                label: 'Commission Generated', description: 'Sum of purchase and renewal commission credits that are not marked reversed.',
                value: formatCurrencyMinor(stats?.totalCommissionGeneratedMinor),
                icon: DollarSign,
              },
              {
                label: 'Pending Payouts', description: 'Total requested amounts and count of payout requests in pending, approved or processing status.',
                value: formatCurrencyMinor(stats?.pendingPayoutsMinor),
                sublabel: `${stats?.pendingPayoutsCount ?? 0} requests`,
                icon: Wallet,
              },
              {
                label: 'Completed Payouts', description: 'Total requested amounts and count of payout requests marked paid. A paid status can be manually recorded and is not always provider-confirmed.',
                value: formatCurrencyMinor(stats?.completedPayoutsMinor),
                sublabel: `${stats?.completedPayoutsCount ?? 0} settled`,
                icon: CheckCircle2,
              },
            ],
          ]}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <TrendAreaChart
          title="Monthly Platform Revenue"
          subtitle="Verified conversion volume across all partner companies"
          data={data?.charts?.monthlyPerformance || []}
          xKey="month"
          yKey="revenueMinor"
          valueFormatter={(v) => formatCurrencyMinor(v)}
        />
        <ComparisonBarChart
          title="Monthly Conversions"
          subtitle="Attributed purchase and renewal events by month"
          data={data?.charts?.monthlyPerformance || []}
          xKey="month"
          yKey="conversions"
        />
      </div>
    </div>
  );
}
