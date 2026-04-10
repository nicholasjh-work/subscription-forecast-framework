// Nicholas Hidalgo - Subscription Forecast Framework

import { useState } from 'react'
import DriverTree from './components/DriverTree'
import ForecastPacing from './components/ForecastPacing'
import VarianceBridge from './components/VarianceBridge'
import ScenarioEngine from './components/ScenarioEngine'
import ExecutiveMemo from './components/ExecutiveMemo'

const TABS = [
  { id: 'drivers', label: 'Driver Tree' },
  { id: 'forecast', label: 'Forecast & Pacing' },
  { id: 'variance', label: 'Variance Bridge' },
  { id: 'scenario', label: 'Scenario Engine' },
  { id: 'memo', label: 'Executive Memo' },
]

const VIEWS = {
  drivers: DriverTree,
  forecast: ForecastPacing,
  variance: VarianceBridge,
  scenario: ScenarioEngine,
  memo: ExecutiveMemo,
}

export default function App() {
  const [activeTab, setActiveTab] = useState('drivers')
  const ActiveView = VIEWS[activeTab]

  return (
    <>
      <style>{`
        *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

        :root {
          --bg: #0a0a0f;
          --surface: #12121a;
          --surface-2: #1a1a26;
          --surface-3: #222233;
          --border: #2a2a3d;
          --text: #e8e8ef;
          --text-secondary: #8888a0;
          --text-muted: #55556a;
          --accent: #6366f1;
          --accent-dim: #4f46e5;
          --green: #22c55e;
          --green-dim: rgba(34, 197, 94, 0.12);
          --red: #ef4444;
          --red-dim: rgba(239, 68, 68, 0.12);
          --amber: #f59e0b;
          --amber-dim: rgba(245, 158, 11, 0.12);
          --blue: #3b82f6;
          --blue-dim: rgba(59, 130, 246, 0.12);
          --font: 'DM Sans', -apple-system, sans-serif;
          --mono: 'JetBrains Mono', monospace;
        }

        body {
          font-family: var(--font);
          background: var(--bg);
          color: var(--text);
          line-height: 1.5;
          -webkit-font-smoothing: antialiased;
        }

        .app-container {
          max-width: 1320px;
          margin: 0 auto;
          padding: 32px 24px;
        }

        .app-header {
          margin-bottom: 32px;
        }

        .app-title {
          font-size: 22px;
          font-weight: 700;
          letter-spacing: -0.3px;
          color: var(--text);
        }

        .app-subtitle {
          font-size: 13px;
          color: var(--text-muted);
          margin-top: 4px;
        }

        .tab-nav {
          display: flex;
          gap: 4px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 4px;
          margin-bottom: 28px;
          overflow-x: auto;
        }

        .tab-btn {
          flex: 1;
          padding: 10px 16px;
          font-family: var(--font);
          font-size: 13px;
          font-weight: 500;
          color: var(--text-secondary);
          background: transparent;
          border: none;
          border-radius: 7px;
          cursor: pointer;
          transition: all 0.15s ease;
          white-space: nowrap;
        }

        .tab-btn:hover {
          color: var(--text);
          background: var(--surface-2);
        }

        .tab-btn.active {
          color: #fff;
          background: var(--accent);
        }

        .card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 24px;
          margin-bottom: 20px;
        }

        .card-title {
          font-size: 15px;
          font-weight: 600;
          color: var(--text);
          margin-bottom: 4px;
        }

        .card-desc {
          font-size: 12px;
          color: var(--text-muted);
          margin-bottom: 20px;
        }

        .metric-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 12px;
          margin-bottom: 24px;
        }

        .metric-card {
          background: var(--surface-2);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 16px;
        }

        .metric-label {
          font-size: 11px;
          font-weight: 500;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 6px;
        }

        .metric-value {
          font-size: 24px;
          font-weight: 700;
          font-family: var(--mono);
          color: var(--text);
          letter-spacing: -0.5px;
        }

        .metric-change {
          font-size: 12px;
          font-weight: 500;
          margin-top: 4px;
        }

        .positive { color: var(--green); }
        .negative { color: var(--red); }
        .neutral { color: var(--text-muted); }

        .data-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }

        .data-table th {
          text-align: left;
          padding: 10px 12px;
          font-size: 11px;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 1px solid var(--border);
        }

        .data-table td {
          padding: 10px 12px;
          border-bottom: 1px solid var(--border);
          font-family: var(--mono);
          font-size: 12px;
          color: var(--text-secondary);
        }

        .data-table tr:last-child td { border-bottom: none; }
        .data-table tr:hover td { background: var(--surface-2); }
        .data-table .right { text-align: right; }

        .tag {
          display: inline-block;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 500;
          font-family: var(--font);
        }

        .tag-green { background: var(--green-dim); color: var(--green); }
        .tag-red { background: var(--red-dim); color: var(--red); }
        .tag-amber { background: var(--amber-dim); color: var(--amber); }
        .tag-blue { background: var(--blue-dim); color: var(--blue); }

        .section-title {
          font-size: 14px;
          font-weight: 600;
          color: var(--text);
          margin-bottom: 12px;
          margin-top: 24px;
        }

        .slider-row {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }

        .slider-label {
          font-size: 12px;
          color: var(--text-secondary);
          min-width: 160px;
        }

        .slider-value {
          font-family: var(--mono);
          font-size: 13px;
          font-weight: 600;
          color: var(--accent);
          min-width: 60px;
          text-align: right;
        }

        input[type="range"] {
          flex: 1;
          height: 4px;
          -webkit-appearance: none;
          background: var(--surface-3);
          border-radius: 2px;
          outline: none;
        }

        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: var(--accent);
          cursor: pointer;
        }

        .memo-container {
          max-width: 760px;
        }

        .memo-container h2 {
          font-size: 18px;
          font-weight: 700;
          margin-top: 28px;
          margin-bottom: 8px;
          color: var(--text);
        }

        .memo-container h3 {
          font-size: 14px;
          font-weight: 600;
          margin-top: 20px;
          margin-bottom: 6px;
          color: var(--text);
        }

        .memo-container p {
          font-size: 14px;
          line-height: 1.7;
          color: var(--text-secondary);
          margin-bottom: 12px;
        }

        .memo-container ul {
          padding-left: 20px;
          margin-bottom: 12px;
        }

        .memo-container li {
          font-size: 14px;
          line-height: 1.7;
          color: var(--text-secondary);
          margin-bottom: 4px;
        }

        .memo-header {
          border-bottom: 1px solid var(--border);
          padding-bottom: 16px;
          margin-bottom: 20px;
        }

        .memo-date {
          font-size: 12px;
          color: var(--text-muted);
        }

        .memo-to {
          font-size: 13px;
          color: var(--text-secondary);
          margin-top: 4px;
        }

        .driver-node {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          background: var(--surface-2);
          border: 1px solid var(--border);
          border-radius: 8px;
          margin-bottom: 6px;
        }

        .driver-node-label {
          font-size: 13px;
          font-weight: 500;
          color: var(--text);
          flex: 1;
        }

        .driver-node-value {
          font-family: var(--mono);
          font-size: 13px;
          color: var(--accent);
        }

        .driver-node-owner {
          font-size: 11px;
          color: var(--text-muted);
        }

        .driver-connector {
          width: 2px;
          height: 12px;
          background: var(--border);
          margin-left: 24px;
        }

        .driver-indent-1 { margin-left: 28px; }
        .driver-indent-2 { margin-left: 56px; }
        .driver-indent-3 { margin-left: 84px; }

        .bridge-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 0;
        }

        .bridge-label {
          font-size: 12px;
          color: var(--text-secondary);
          min-width: 130px;
        }

        .bridge-bar-fill {
          height: 28px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          padding: 0 10px;
          font-family: var(--mono);
          font-size: 11px;
          font-weight: 600;
          min-width: 60px;
        }

        .two-col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        @media (max-width: 768px) {
          .two-col { grid-template-columns: 1fr; }
          .metric-grid { grid-template-columns: repeat(2, 1fr); }
          .tab-nav { flex-wrap: nowrap; }
        }

        .chart-container {
          width: 100%;
          height: 320px;
        }

        .recharts-cartesian-grid-horizontal line,
        .recharts-cartesian-grid-vertical line {
          stroke: var(--border);
        }

        .footer {
          text-align: center;
          padding: 40px 0 20px;
          font-size: 12px;
          color: var(--text-muted);
        }

        .footer a {
          color: var(--accent);
          text-decoration: none;
        }
      `}</style>

      <div className="app-container">
        <header className="app-header">
          <div className="app-title">Subscription Revenue Forecasting & Planning Framework</div>
          <div className="app-subtitle">Driver-based financial planning for a DTC subscription business</div>
        </header>

        <nav className="tab-nav">
          {TABS.map(t => (
            <button
              key={t.id}
              className={`tab-btn ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <ActiveView />

        <footer className="footer">
          Nicholas Hidalgo &middot; <a href="https://nicholashidalgo.com" target="_blank" rel="noopener">nicholashidalgo.com</a>
        </footer>
      </div>
    </>
  )
}
