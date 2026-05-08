import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { DayRecord } from '../types';
import './TrendChart.css';

interface Props { days: DayRecord[]; }

function sumKey(d: DayRecord[], k: string) { return d.reduce((a, r) => a + (r.metrics[k] ?? 0), 0); }
function avgKey(d: DayRecord[], k: string): number | null {
  const v = d.filter(r => r.metrics[k] != null);
  if (!v.length) return null;
  return v.reduce((a, r) => a + (r.metrics[k] as number), 0) / v.length;
}

export function SupportPanel({ days }: Props) {
  const last30 = days.slice(-30);
  const tickets = sumKey(last30, 'support_tickets_opened');
  const resTime = avgKey(last30, 'support_avg_resolution_hours');
  const chartData = last30.map(d => ({ date: d.date.slice(5), tickets: d.metrics['support_tickets_opened'] ?? 0 }));

  return (
    <div className="trend-card" style={{ minHeight: 220 }}>
      <div className="trend-card-header">
        <span className="trend-card-title">Soporte (30 días)</span>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            <strong style={{ color: 'var(--color-text)', fontVariantNumeric: 'tabular-nums' }}>{tickets}</strong> tickets
          </span>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            <strong style={{ color: 'var(--color-text)', fontVariantNumeric: 'tabular-nums' }}>{resTime != null ? `${resTime.toFixed(0)}h` : '—'}</strong> resolución
          </span>
        </div>
      </div>
      <div style={{ flex: 1, minHeight: 160 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--color-text-faint)' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 10, fill: 'var(--color-text-faint)' }} tickLine={false} axisLine={false} width={28} />
            <Tooltip
              contentStyle={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '12px', color: 'var(--color-text)' }}
              formatter={(v: number) => [v, 'Tickets']}
            />
            <Bar dataKey="tickets" fill="var(--color-purple)" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
