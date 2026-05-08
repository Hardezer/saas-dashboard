import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { Insight } from '../utils/metrics';
import './InsightBar.css';

interface Props { insights: Insight[]; }

const ICON = { critical: AlertCircle, warning: AlertTriangle, positive: CheckCircle2 };

export function InsightBar({ insights }: Props) {
  return (
    <div className="insight-bar">
      <div className="insight-bar-title">🔍 Foco del día</div>
      <div className="insights-list">
        {insights.length === 0
          ? <span className="insight-empty">Sin alertas significativas esta semana.</span>
          : insights.map((ins, i) => {
              const Icon = ICON[ins.level];
              return (
                <div key={i} className={`insight-chip ${ins.level}`}>
                  <div className="insight-chip-icon"><Icon size={14} /></div>
                  <div className="insight-chip-text">
                    <span className="insight-chip-title">{ins.title}</span>
                    <span className="insight-chip-detail">{ins.detail}</span>
                  </div>
                </div>
              );
            })}
      </div>
    </div>
  );
}
