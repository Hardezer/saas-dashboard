import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { DayRecord } from '../types';
import './TrendChart.css';

interface Props {
  days: DayRecord[];
  metricKey: string;
  title: string;
  color: string;
  period?: number;
  formatter?: (v: number) => string;
}

export function TrendChart({ days, metricKey, title, color, period = 30, formatter }: Props) {
  const slice = days.slice(-period);
  const data = slice.map(d => ({ date: d.date.slice(5), value: d.metrics[metricKey] ?? null }));
  const fmt = formatter ?? ((v: number) => v.toFixed(0));

  return (
    <div className="trend-card">
      <div className="trend-card-header">
        <span className="trend-card-title">{title}</span>
        <span className="trend-card-period">Últimos {period} días</span>
      </div>
      <div className="trend-chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-divider)" />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--color-text-faint)' }}
              tickLine={false} axisLine={false} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 10, fill: 'var(--color-text-faint)' }}
              tickLine={false} axisLine={false} width={36} tickFormatter={fmt} />
            <Tooltip
              contentStyle={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '12px', color: 'var(--color-text)' }}
              formatter={(v: number) => [fmt(v), title]}
              labelStyle={{ color: 'var(--color-text-muted)', marginBottom: 2 }}
            />
            <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2}
              dot={false} activeDot={{ r: 4 }} connectNulls />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
