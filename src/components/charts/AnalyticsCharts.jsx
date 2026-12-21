'use client';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui';

function ChartEmptyState({ icon: Icon }) {
  return (
    <div className="flex h-52 flex-col items-center justify-center px-4 text-center">
      <Icon className="mb-2 h-5 w-5 text-brand-500/45" />
      <p className="text-xs font-medium text-slate-800">No chart data recorded yet</p>
      <p className="mt-0.5 text-[11px] text-slate-500">
        Trends will populate automatically as activity is tracked.
      </p>
    </div>
  );
}

export function TrendAreaChart({
  title,
  subtitle,
  data = [],
  xKey = 'month',
  yKey = 'revenueMinor',
  valueFormatter = (v) => v,
  color = '#031d44',
}) {
  const formatted = data.map((d) => ({
    ...d,
    displayValue: Number(d[yKey] || 0),
  }));

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-950">{title}</h3>
          {subtitle && (
            <p className="mt-0.5 text-[11px] text-slate-500">{subtitle}</p>
          )}
        </div>
      </div>
      {formatted.length === 0 ? (
        <ChartEmptyState icon={TrendingUp} />
      ) : (
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={formatted} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.8} />
              <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#64748b' }} stroke="#e2e8f0" />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                stroke="#e2e8f0"
                tickFormatter={valueFormatter}
              />
              <Tooltip
                formatter={(val) => [valueFormatter(val), title]}
                contentStyle={{
                  fontSize: '12px',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 14px 35px rgba(15, 23, 42, 0.12)',
                }}
              />
              <Area
                type="monotone"
                dataKey="displayValue"
                stroke={color}
                strokeWidth={2}
                fill={color}
                fillOpacity={0.14}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}

export function ComparisonBarChart({
  title,
  subtitle,
  data = [],
  xKey = 'name',
  yKey = 'value',
  valueFormatter = (v) => v,
  color = '#031d44',
}) {
  return (
    <Card className="p-5">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-950">{title}</h3>
        {subtitle && (
          <p className="mt-0.5 text-[11px] text-slate-500">{subtitle}</p>
        )}
      </div>
      {data.length === 0 ? (
        <ChartEmptyState icon={BarChart3} />
      ) : (
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.8} />
              <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#64748b' }} stroke="#e2e8f0" />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                stroke="#e2e8f0"
                tickFormatter={valueFormatter}
              />
              <Tooltip
                formatter={(val) => [valueFormatter(val), title]}
                contentStyle={{
                  fontSize: '12px',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 14px 35px rgba(15, 23, 42, 0.12)',
                }}
              />
              <Bar dataKey={yKey} fill={color} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
