// Nicholas Hidalgo - Forecast & Pacing View

import { useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, BarChart, Bar } from 'recharts'
import forecastVersions from '../data/forecast_versions.json'
import monthlySummary from '../data/monthly_summary.json'

const fmt = (n) => {
  if (n >= 1000000) return `$${(n / 1000000).toFixed(2)}M`
  if (n >= 1000) return `$${(n / 1000).toFixed(0)}K`
  return `$${n.toFixed(0)}`
}

const fmtN = (n) => n >= 1000 ? `${(n / 1000).toFixed(1)}K` : n.toString()

export default function ForecastPacing() {
  const pivoted = useMemo(() => {
    const grouped = {}
    forecastVersions.forEach(f => {
      if (!grouped[f.month]) grouped[f.month] = { month: f.month.slice(2) }
      if (f.version === 'budget') {
        grouped[f.month].budget = f.forecast_revenue
        grouped[f.month].budgetSubs = f.forecast_new_subs
        grouped[f.month].budgetActive = f.forecast_ending_active
      } else if (f.version === 'rolling_forecast') {
        grouped[f.month].rolling = f.forecast_revenue
        grouped[f.month].rollingSubs = f.forecast_new_subs
        grouped[f.month].rollingActive = f.forecast_ending_active
      } else {
        grouped[f.month].actual = f.forecast_revenue
        grouped[f.month].actualSubs = f.forecast_new_subs
        grouped[f.month].actualActive = f.forecast_ending_active
      }
    })
    return Object.values(grouped).sort((a, b) => a.month.localeCompare(b.month))
  }, [])

  const accuracyData = pivoted.map(m => ({
    month: m.month,
    budgetMAPE: m.actual > 0 ? Math.abs((m.budget - m.actual) / m.actual * 100) : 0,
    rollingMAPE: m.actual > 0 ? Math.abs((m.rolling - m.actual) / m.actual * 100) : 0,
  }))

  const avgBudgetMAPE = (accuracyData.reduce((s, d) => s + d.budgetMAPE, 0) / accuracyData.length).toFixed(1)
  const avgRollingMAPE = (accuracyData.reduce((s, d) => s + d.rollingMAPE, 0) / accuracyData.length).toFixed(1)

  const ytdBudget = pivoted.reduce((s, d) => s + (d.budget || 0), 0)
  const ytdActual = pivoted.reduce((s, d) => s + (d.actual || 0), 0)
  const ytdVariance = ytdActual - ytdBudget
  const ytdVariancePct = ytdBudget > 0 ? (ytdVariance / ytdBudget * 100).toFixed(1) : 0

  const latestActual = pivoted[pivoted.length - 1]
  const budgetBias = pivoted.reduce((s, d) => s + ((d.budget || 0) - (d.actual || 0)), 0) / pivoted.length

  return (
    <div>
      <div className="metric-grid">
        <div className="metric-card">
          <div className="metric-label">YTD Budget</div>
          <div className="metric-value">{fmt(ytdBudget)}</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">YTD Actual</div>
          <div className="metric-value">{fmt(ytdActual)}</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">YTD Variance</div>
          <div className="metric-value" style={{ color: ytdVariance >= 0 ? 'var(--green)' : 'var(--red)' }}>
            {ytdVariance >= 0 ? '+' : ''}{fmt(ytdVariance)}
          </div>
          <div className={`metric-change ${ytdVariance >= 0 ? 'positive' : 'negative'}`}>{ytdVariancePct}%</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Budget MAPE</div>
          <div className="metric-value">{avgBudgetMAPE}%</div>
          <div className="metric-change neutral">avg absolute error</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Rolling Forecast MAPE</div>
          <div className="metric-value">{avgRollingMAPE}%</div>
          <div className="metric-change neutral">avg absolute error</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Budget Bias</div>
          <div className="metric-value">{budgetBias > 0 ? '+' : ''}{fmt(budgetBias)}</div>
          <div className="metric-change neutral">{budgetBias > 0 ? 'over-forecast' : 'under-forecast'} avg</div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Revenue: Budget vs Rolling Forecast vs Actual</div>
        <div className="card-desc">2025 monthly comparison across planning versions</div>
        <div className="chart-container">
          <ResponsiveContainer>
            <LineChart data={pivoted}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3d" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#8888a0' }} />
              <YAxis tick={{ fontSize: 11, fill: '#8888a0' }} tickFormatter={v => fmt(v)} />
              <Tooltip
                contentStyle={{ background: '#1a1a26', border: '1px solid #2a2a3d', borderRadius: 8, fontSize: 12 }}
                formatter={(v) => fmt(v)}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="budget" stroke="#f59e0b" strokeWidth={2} strokeDasharray="6 3" dot={false} name="Budget" />
              <Line type="monotone" dataKey="rolling" stroke="#3b82f6" strokeWidth={2} strokeDasharray="4 2" dot={false} name="Rolling Forecast" />
              <Line type="monotone" dataKey="actual" stroke="#22c55e" strokeWidth={2.5} dot={{ r: 3 }} name="Actual" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-title">Forecast Accuracy (MAPE)</div>
          <div className="card-desc">Lower is better. Rolling forecast should outperform budget.</div>
          <div className="chart-container">
            <ResponsiveContainer>
              <BarChart data={accuracyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3d" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#8888a0' }} />
                <YAxis tick={{ fontSize: 11, fill: '#8888a0' }} tickFormatter={v => `${v.toFixed(0)}%`} />
                <Tooltip
                  contentStyle={{ background: '#1a1a26', border: '1px solid #2a2a3d', borderRadius: 8, fontSize: 12 }}
                  formatter={(v) => `${v.toFixed(2)}%`}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="budgetMAPE" fill="#f59e0b" radius={[3, 3, 0, 0]} name="Budget MAPE" />
                <Bar dataKey="rollingMAPE" fill="#3b82f6" radius={[3, 3, 0, 0]} name="Rolling MAPE" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Active Members: Plan vs Actual</div>
          <div className="chart-container">
            <ResponsiveContainer>
              <LineChart data={pivoted}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3d" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#8888a0' }} />
                <YAxis tick={{ fontSize: 11, fill: '#8888a0' }} tickFormatter={v => fmtN(v)} />
                <Tooltip
                  contentStyle={{ background: '#1a1a26', border: '1px solid #2a2a3d', borderRadius: 8, fontSize: 12 }}
                  formatter={(v) => fmtN(v)}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="budgetActive" stroke="#f59e0b" strokeWidth={2} strokeDasharray="6 3" dot={false} name="Budget" />
                <Line type="monotone" dataKey="actualActive" stroke="#22c55e" strokeWidth={2.5} dot={{ r: 3 }} name="Actual" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Monthly Detail</div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Month</th>
              <th className="right">Budget</th>
              <th className="right">Rolling FC</th>
              <th className="right">Actual</th>
              <th className="right">Bgt Var %</th>
              <th className="right">RF Var %</th>
              <th className="right">Bgt MAPE</th>
              <th className="right">RF MAPE</th>
            </tr>
          </thead>
          <tbody>
            {pivoted.map((m, i) => {
              const bgtVar = m.budget > 0 ? ((m.actual - m.budget) / m.budget * 100).toFixed(1) : '0'
              const rfVar = m.rolling > 0 ? ((m.actual - m.rolling) / m.rolling * 100).toFixed(1) : '0'
              return (
                <tr key={i}>
                  <td style={{ fontFamily: 'var(--font)', color: 'var(--text)' }}>20{m.month}</td>
                  <td className="right">{fmt(m.budget)}</td>
                  <td className="right">{fmt(m.rolling)}</td>
                  <td className="right" style={{ color: 'var(--green)' }}>{fmt(m.actual)}</td>
                  <td className="right">
                    <span className={parseFloat(bgtVar) >= 0 ? 'positive' : 'negative'}>{bgtVar}%</span>
                  </td>
                  <td className="right">
                    <span className={parseFloat(rfVar) >= 0 ? 'positive' : 'negative'}>{rfVar}%</span>
                  </td>
                  <td className="right">{accuracyData[i]?.budgetMAPE.toFixed(1)}%</td>
                  <td className="right">{accuracyData[i]?.rollingMAPE.toFixed(1)}%</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
