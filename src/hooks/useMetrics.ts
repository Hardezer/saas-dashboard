import { useState, useEffect } from 'react';
import type { MetricsData, DatasetKey, Dataset } from '../types';

interface UseMetricsResult {
  data: MetricsData | null;
  loading: boolean;
  error: string | null;
  activeDataset: DatasetKey;
  setActiveDataset: (k: DatasetKey) => void;
  dataset: Dataset | null;
}

export function useMetrics(): UseMetricsResult {
  const [data, setData] = useState<MetricsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeDataset, setActiveDataset] = useState<DatasetKey>('A');

  useEffect(() => {
    fetch('/metrics.json')
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then((json: MetricsData) => { setData(json); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, []);

  return {
    data, loading, error, activeDataset, setActiveDataset,
    dataset: data ? data[activeDataset] : null
  };
}
