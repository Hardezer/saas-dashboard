import { Sun, Moon, RefreshCw } from 'lucide-react';
import type { DatasetKey } from '../types';
import './Header.css';

interface Props {
  theme: string;
  toggleTheme: () => void;
  activeDataset: DatasetKey;
  setActiveDataset: (k: DatasetKey) => void;
  lastUpdated: string;
}

const DATASETS: DatasetKey[] = ['A', 'B', 'C', 'D'];

export function Header({ theme, toggleTheme, activeDataset, setActiveDataset, lastUpdated }: Props) {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <header className="app-header">
      <div className="header-left">
        <svg className="logo-mark" width="28" height="28" viewBox="0 0 28 28" fill="none" aria-label="Sales Command Center">
          <rect x="2" y="2" width="11" height="11" rx="2" fill="currentColor" opacity="1"/>
          <rect x="15" y="2" width="11" height="11" rx="2" fill="currentColor" opacity="0.5"/>
          <rect x="2" y="15" width="11" height="11" rx="2" fill="currentColor" opacity="0.5"/>
          <rect x="15" y="15" width="11" height="11" rx="2" fill="currentColor" opacity="0.25"/>
        </svg>
        <div className="header-title-group">
          <span className="header-title">Sales Command</span>
          <span className="header-subtitle">{dateStr} · {timeStr}</span>
        </div>
      </div>
      <div className="header-center">
        <div className="dataset-switcher" role="tablist" aria-label="Dataset">
          {DATASETS.map(k => (
            <button key={k} role="tab" aria-selected={activeDataset === k}
              className={`dataset-tab ${activeDataset === k ? 'active' : ''}`}
              onClick={() => setActiveDataset(k)}>
              Dataset {k}
            </button>
          ))}
        </div>
      </div>
      <div className="header-right">
        <span className="last-updated"><RefreshCw size={12} />{lastUpdated}</span>
        <button className="theme-toggle" onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  );
}
