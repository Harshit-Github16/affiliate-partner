'use client';

import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { formatCurrencyMinor } from '@/utils/format';
import { ComparisonBarChart } from '@/components/charts/AnalyticsCharts';
import { Skeleton } from '@/components/ui';

export default function AdminReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'reports'],
    queryFn: () => apiRequest('/api/admin/reports'), });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Platform Reports</h1>
        <p className="text-xs text-slate-500">Company revenue rankings and category distribution.</p>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <ComparisonBarChart
            title="Top Companies by Tracked Revenue"
            data={data?.companyPerformance || []}
            xKey="companyName"
            yKey="revenueMinor"
            valueFormatter={(v) => formatCurrencyMinor(v)}
          />
          <ComparisonBarChart
            title="Companies by Category"
            data={data?.companiesByCategory || []}
            xKey="category"
            yKey="count"
            color="#0ea5e9"
          />
        </div>
      )}
    </div>
  );
}
