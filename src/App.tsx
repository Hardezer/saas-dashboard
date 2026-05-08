import { useState, useEffect, useMemo } from 'react';
import { useMetrics } from './hooks/useMetrics';
import { Header } from './components/Header';
import { KPICard } from './components/KPICard';
import { InsightBar } from './components/InsightBar';
import { TrendChart } from './components/TrendChart';
import { FunnelChart } from './components/FunnelChart';
import { SupportPanel } from './components/SupportPanel';
import {
  getLastNDays, sum, avg, latest, winRate,
  formatValue, delta, isDeltaGood, generateInsights
} from './utils/metrics';
import './App.css';

export default function App() {
  const { dataset, loading, error, activeDataset, setActiveDataset } = useMetrics();
  const [theme, setTheme] = useState(() =>
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  const { kpis, insights, allDays } = useMemo(() => {
    if (!dataset || dataset.days.length === 0)
      return { kpis: [], insights: [], allDays: [] };

    const days = dataset.days;
    const last7 = getLastNDays(days, 7);
    const prev7 = days.slice(-14, -7);

    const wr = winRate(last7);    const wrPrev = winRate(prev7);
    const rt = avg(last7, 'avg_response_time_min'); const rtPrev = avg(prev7, 'avg_response_time_min');
    const stale = latest(last7, 'stale_deals');     const stalePrev = latest(prev7, 'stale_deals');
    const leads = sum(last7, 'leads_created');       const leadsPrev = sum(prev7, 'leads_created');
    const won = sum(last7, 'deals_won');             const wonPrev = sum(prev7, 'deals_won');
    const traffic = sum(last7, 'traffic');           const trafficPrev = sum(prev7, 'traffic');

    return {
      kpis: [
        { label: 'Win Rate (7d)',       value: wr != null ? `${(wr*100).toFixed(1)}%` : '—', deltaGood: isDeltaGood(delta(wr,wrPrev).pct, 'higher_is_better'), deltaPct: delta(wr,wrPrev).pct },
        { label: 'Deals Ganados (7d)',  value: formatValue(won,'deals'),    deltaGood: isDeltaGood(delta(won,wonPrev).pct,'higher_is_better'),     deltaPct: delta(won,wonPrev).pct },
        { label: 'Leads Creados (7d)',  value: formatValue(leads,'leads'),  deltaGood: isDeltaGood(delta(leads,leadsPrev).pct,'higher_is_better'), deltaPct: delta(leads,leadsPrev).pct },
        { label: 'Tráfico (7d)',        value: formatValue(traffic,'visits'),deltaGood: isDeltaGood(delta(traffic,trafficPrev).pct,'higher_is_better'),deltaPct: delta(traffic,trafficPrev).pct },
        { label: 'Resp. Leads (7d)',    value: formatValue(rt,'min'),       deltaGood: isDeltaGood(delta(rt,rtPrev).pct,'lower_is_better'),        deltaPct: delta(rt,rtPrev).pct },
        { label: 'Deals Estancados',    value: formatValue(stale,'deals'),  deltaGood: isDeltaGood(delta(stale,stalePrev).pct,'lower_is_better'),  deltaPct: delta(stale,stalePrev).pct },
      ],
      insights: generateInsights(days),
      allDays: days,
    };
  }, [dataset]);

  const now = new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="app-layout">
      <Header theme={theme} toggleTheme={toggleTheme}
        activeDataset={activeDataset} setActiveDataset={setActiveDataset}
        lastUpdated={`Hoy ${now}`} />

      {error && (
        <div className="error-banner">
          ⚠️ No se pudo cargar metrics.json — {error}. Pon tu archivo en <code>public/metrics.json</code>.
        </div>
      )}

      <InsightBar insights={insights} />

      <main className="app-main">
        <section className="kpi-grid">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <KPICard key={i} label="Cargando..." value="—" deltaGood="neutral" deltaPct={null} loading />
              ))
            : kpis.map((k, i) => <KPICard key={i} {...k} />)
          }
        </section>

        <section className="charts-grid">
          {!loading && allDays.length > 0 && (
            <>
              <FunnelChart days={allDays} period={30} />
              <TrendChart days={allDays} metricKey="avg_response_time_min"
                title="Tiempo de respuesta a leads" color="var(--color-warning)" period={30}
                formatter={v => `${v.toFixed(0)} min`} />
              <TrendChart days={allDays} metricKey="traffic"
                title="Tráfico diario" color="var(--color-blue)" period={60}
                formatter={v => v >= 1000 ? `${(v/1000).toFixed(1)}K` : `${v.toFixed(0)}`} />
              <TrendChart days={allDays} metricKey="stale_deals"
                title="Deals estancados" color="var(--color-error)" period={30}
                formatter={v => `${v.toFixed(0)}`} />
              <SupportPanel days={allDays} />
              <TrendChart days={allDays} metricKey="avg_deal_cycle_days"
                title="Ciclo de cierre" color="var(--color-gold)" period={30}
                formatter={v => `${v.toFixed(1)} d`} />
            </>
          )}
          {loading && Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: '220px', borderRadius: 'var(--radius-lg)' }} />
          ))}
        </section>
      </main>
    </div>
  );
}
