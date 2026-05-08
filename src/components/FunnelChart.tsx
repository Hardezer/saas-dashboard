import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { DayRecord } from '../types';
import './TrendChart.css';

interface Props { days: DayRecord[]; period?: number; }

const STEPS = [
  { key: 'traffic',         label: 'Tráfico',     color: 'var(--color-blue)' },
  { key: 'leads_created',   label: 'Leads',        color: 'var(--color-primary)' },
  { key: 'leads_qualified', label: 'Calificados',  color: 'var(--color-gold)' },
  { key: 'deals_created',   label: 'Deals',        color: 'var(--color-orange)' },
  { key: 'deals_won',       label: 'Ganados',      color: 'var(--color-success)' },
];

function sumKey(days: DayRecord[], key: string) {
  return days.reduce((acc, d) => acc + (d.metrics[key] ?? 0), 0);
}

export function FunnelChart({ days, period = 30 }: Props) {
  const slice = days.slice(-period);
  const data = STEPS.map(s => ({ name: s.label, value: sumKey(slice, s.key), color: s.color }));
  const max = data[0]?.value || 1;

  const convs = data.map((d, i) => {
    if (i === 0) return '100%';
    const prev = data[i-1].value;
    return prev > 0 ? `${((d.value / prev) * 100).toFixed(1)}%` : '—';
  });

  return (
    <div className="trend-card" style={{ minHeight: 220 }}>
      <div className="trend-card-header">
        <span className="trend-card-title">Embudo de conversión</span>
        <span className="trend-card-period">Últimos {period} días</span>
      </div>
      <div style={{ flex: 1, minHeight: 160 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 48, left: 72, bottom: 0 }}>
            <XAxis type="number" hide domain={[0, max * 1.1]} />
            <YAxis type="category" dataKey="name"
              tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
              axisLine={false} tickLine={false} width={68} />
            <Tooltip
              contentStyle={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '12px', color: 'var(--color-text)' }}
              formatter={(v: number, _name: string, props: { dataIndex?: number }) =>
                [`${v.toLocaleString('es-CL')}  (conv: ${convs[props.dataIndex ?? 0]})`, '']}
            />
            <Bar dataKey="value" radius={[0, 4, 4, 0]}
              label={{ position: 'right', fontSize: 10, fill: 'var(--color-text-faint)',
                formatter: (_v: unknown, _n: unknown, index: number) => convs[index] }}>
              {data.map((entry, index) => <Cell key={index} fill={entry.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
