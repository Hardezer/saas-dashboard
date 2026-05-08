import type { DayRecord } from '../types';

export function getLastNDays(days: DayRecord[], n: number): DayRecord[] {
  return days.slice(-n);
}

export function sum(days: DayRecord[], key: string): number {
  return days.reduce((acc, d) => {
    const v = d.metrics[key];
    return v != null ? acc + v : acc;
  }, 0);
}

export function avg(days: DayRecord[], key: string): number | null {
  const valid = days.filter(d => d.metrics[key] != null);
  if (valid.length === 0) return null;
  return valid.reduce((acc, d) => acc + (d.metrics[key] as number), 0) / valid.length;
}

export function latest(days: DayRecord[], key: string): number | null {
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].metrics[key] != null) return days[i].metrics[key] as number;
  }
  return null;
}

export function winRate(days: DayRecord[]): number | null {
  const won = sum(days, 'deals_won');
  const lost = sum(days, 'deals_lost');
  if (won + lost === 0) return null;
  return won / (won + lost);
}

export function conversionRate(days: DayRecord[], from: string, to: string): number | null {
  const fromVal = sum(days, from);
  const toVal = sum(days, to);
  if (fromVal === 0) return null;
  return toVal / fromVal;
}

export function delta(current: number | null, previous: number | null) {
  if (current == null || previous == null || previous === 0) return { pct: null, abs: null };
  return { pct: (current - previous) / previous, abs: current - previous };
}

export function formatValue(v: number | null, unit: string): string {
  if (v == null) return '—';
  if (['visits','leads','deals','tickets'].includes(unit))
    return v >= 1000 ? `${(v/1000).toFixed(1)}K` : Math.round(v).toString();
  if (unit === 'min') return `${v.toFixed(0)} min`;
  if (unit === 'days') return `${v.toFixed(1)} d`;
  if (unit === 'hrs') return `${v.toFixed(1)} h`;
  return v.toFixed(1);
}

export function isDeltaGood(
  pct: number | null,
  direction: 'higher_is_better' | 'lower_is_better'
): 'good' | 'bad' | 'neutral' {
  if (pct == null || pct === 0) return 'neutral';
  return (direction === 'higher_is_better') === (pct > 0) ? 'good' : 'bad';
}

export type InsightLevel = 'critical' | 'warning' | 'positive';
export interface Insight {
  level: InsightLevel;
  title: string;
  detail: string;
  metric: string;
}

export function generateInsights(days: DayRecord[]): Insight[] {
  const insights: Insight[] = [];
  if (days.length < 14) return insights;
  const last7 = getLastNDays(days, 7);
  const prev7 = days.slice(-14, -7);

  const wr7 = winRate(last7); const wrPrev = winRate(prev7);
  if (wr7 != null && wrPrev != null) {
    const diff = wr7 - wrPrev;
    if (diff < -0.05) insights.push({ level: 'critical', metric: 'win_rate', title: `Win rate cayó ${(Math.abs(diff)*100).toFixed(0)}pp`, detail: `${(wr7*100).toFixed(0)}% vs ${(wrPrev*100).toFixed(0)}% semana anterior.` });
    else if (diff > 0.05) insights.push({ level: 'positive', metric: 'win_rate', title: `Win rate subió ${(diff*100).toFixed(0)}pp`, detail: `${(wr7*100).toFixed(0)}% vs ${(wrPrev*100).toFixed(0)}% semana anterior.` });
  }

  const rt7 = avg(last7, 'avg_response_time_min'); const rtPrev = avg(prev7, 'avg_response_time_min');
  if (rt7 != null) {
    if (rt7 > 60) insights.push({ level: 'critical', metric: 'avg_response_time_min', title: `Respuesta crítica: ${rt7.toFixed(0)} min`, detail: `Más de 60 min daña la conversión de leads directamente.` });
    else if (rtPrev != null && (rt7 - rtPrev)/rtPrev > 0.2)
      insights.push({ level: 'warning', metric: 'avg_response_time_min', title: `Tiempo respuesta +${(((rt7-rtPrev)/rtPrev)*100).toFixed(0)}%`, detail: `De ${rtPrev.toFixed(0)} a ${rt7.toFixed(0)} min promedio.` });
    else if (rtPrev != null && (rt7 - rtPrev)/rtPrev < -0.15)
      insights.push({ level: 'positive', metric: 'avg_response_time_min', title: `Respuesta más ágil: ${rt7.toFixed(0)} min`, detail: `Bajó ${((Math.abs((rt7-rtPrev)/rtPrev))*100).toFixed(0)}% vs semana anterior.` });
  }

  const stale = latest(last7, 'stale_deals'); const stalePrev = latest(prev7, 'stale_deals');
  if (stale != null && stale > 5)
    insights.push({ level: stale > 15 ? 'critical' : 'warning', metric: 'stale_deals', title: `${stale} deals estancados >60 días`, detail: stalePrev != null && stale > stalePrev ? `Subió desde ${stalePrev}. Limpiar pipeline hoy.` : `Liberar estos deals mejora el forecast.` });

  const conv7 = conversionRate(last7, 'leads_created', 'leads_qualified');
  const convPrev = conversionRate(prev7, 'leads_created', 'leads_qualified');
  if (conv7 != null && convPrev != null) {
    const pct = (conv7 - convPrev) / convPrev;
    if (pct < -0.2) insights.push({ level: 'warning', metric: 'leads_qualified', title: `Calificación de leads −${(Math.abs(pct)*100).toFixed(0)}%`, detail: `Revisar calidad del tráfico o criterios de calificación.` });
    else if (pct > 0.2) insights.push({ level: 'positive', metric: 'leads_qualified', title: `+${(pct*100).toFixed(0)}% leads calificados`, detail: `De ${(convPrev*100).toFixed(0)}% a ${(conv7*100).toFixed(0)}% tasa lead→calificado.` });
  }

  const res7 = avg(last7, 'support_avg_resolution_hours');
  if (res7 != null && res7 > 48)
    insights.push({ level: 'warning', metric: 'support_avg_resolution_hours', title: `Soporte: ${res7.toFixed(0)} hrs resolución`, detail: `Por encima del SLA (48 h). Riesgo de churn.` });

  const t7 = sum(last7, 'traffic'); const tp = sum(prev7, 'traffic');
  if (tp > 0) {
    const pct = (t7 - tp) / tp;
    if (pct < -0.25) insights.push({ level: 'warning', metric: 'traffic', title: `Tráfico −${(Math.abs(pct)*100).toFixed(0)}% esta semana`, detail: `Pipeline futuro en riesgo si continúa la tendencia.` });
    else if (pct > 0.25) insights.push({ level: 'positive', metric: 'traffic', title: `Tráfico +${(pct*100).toFixed(0)}% esta semana`, detail: `Mayor tráfico llenará el pipeline próximamente.` });
  }

  const order: Record<InsightLevel, number> = { critical: 0, warning: 1, positive: 2 };
  return insights.sort((a,b) => order[a.level] - order[b.level]).slice(0, 5);
}
