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
      <Icon className="mb-2 h-5 w-5 text-white/45" />
      <p className="text-xs font-medium text-white">No chart data recorded yet</p>
      <p className="mt-0.5 text-[11px] text-white/55">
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
  color = '#668c4b',
}) {
  const strokeColor = color === '#031d44' || color === '#04395e' || color === '#ffffff' ? '#668c4b' : color;
  const formatted = data.map((d) => ({
    ...d,
    displayValue: Number(d[yKey] || 0),
  }));

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          {subtitle && (
            <p className="mt-0.5 text-[11px] text-white/55">{subtitle}</p>
          )}
        </div>
      </div>
      {formatted.length === 0 ? (
        <ChartEmptyState icon={TrendingUp} />
      ) : (
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={formatted} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#dce4d8" opacity={0.85} />
              <XAxis
                dataKey={xKey}
                tick={{ fontSize: 11, fill: '#728174' }}
                stroke="#dce4d8"
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#728174' }}
                stroke="#dce4d8"
                tickFormatter={valueFormatter}
              />
              <Tooltip
                cursor={{ fill: '#edf3ea' }}
                formatter={(val) => [valueFormatter(val), title]}
                contentStyle={{
                  fontSize: '12px',
                  borderRadius: '12px',
                  backgroundColor: '#ffffff',
                  border: '1px solid #dce4d8',
                  color: '#16241f',
                  boxShadow: '0 12px 30px rgba(28, 48, 37, 0.12)',
                }}
              />
              <Area
                type="monotone"
                dataKey="displayValue"
                stroke={strokeColor}
                strokeWidth={2}
                fill={strokeColor}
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
  color = '#668c4b',
}) {
  const fillColor = color === '#031d44' || color === '#04395e' || color === '#ffffff' ? '#668c4b' : color;

  return (
    <Card className="p-5">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        {subtitle && (
          <p className="mt-0.5 text-[11px] text-white/55">{subtitle}</p>
        )}
      </div>
      {data.length === 0 ? (
        <ChartEmptyState icon={BarChart3} />
      ) : (
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#dce4d8" opacity={0.85} />
              <XAxis
                dataKey={xKey}
                tick={{ fontSize: 11, fill: '#728174' }}
                stroke="#dce4d8"
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#728174' }}
                stroke="#dce4d8"
                tickFormatter={valueFormatter}
              />
              <Tooltip
                cursor={{ fill: '#edf3ea' }}
                formatter={(val) => [valueFormatter(val), title]}
                contentStyle={{
                  fontSize: '12px',
                  borderRadius: '12px',
                  backgroundColor: '#ffffff',
                  border: '1px solid #dce4d8',
                  color: '#16241f',
                  boxShadow: '0 12px 30px rgba(28, 48, 37, 0.12)',
                }}
              />
              <Bar dataKey={yKey} fill={fillColor} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
