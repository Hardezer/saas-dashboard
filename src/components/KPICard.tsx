import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import './KPICard.css';

interface Props {
  label: string;
  value: string;
  deltaGood: 'good' | 'bad' | 'neutral';
  deltaPct: number | null;
  period?: string;
  loading?: boolean;
}

export function KPICard({ label, value, deltaGood, deltaPct, period = 'vs semana ant.', loading }: Props) {
  if (loading) {
    return (
      <div className="kpi-card kpi-skeleton">
        <div className="kpi-label">{label}</div>
        <div className="skeleton kpi-value-sk" />
        <div className="skeleton kpi-delta-sk" />
      </div>
    );
  }
  const Icon = deltaPct == null ? Minus : deltaPct > 0 ? TrendingUp : TrendingDown;
  return (
    <div className={`kpi-card ${deltaGood}`}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-footer">
        <div className={`kpi-delta ${deltaGood}`}>
          <Icon size={12} />
          {deltaPct != null ? `${deltaPct > 0 ? '+' : ''}${(deltaPct * 100).toFixed(1)}%` : '—'}
        </div>
        <span className="kpi-period">{period}</span>
      </div>
    </div>
  );
}
