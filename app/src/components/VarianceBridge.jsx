// Nicholas Hidalgo - Variance Bridge View

import { useState, useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts'
import varianceBridge from '../data/variance_bridge.json'

const fmt = (n) => {
  if (Math.abs(n) >= 1000000) return `$${(n / 1000000).toFixed(2)}M`
  if (Math.abs(n) >= 1000) return `$${(n / 1000).toFixed(1)}K`
  return `$${n.toFixed(0)}`
}

const COLORS = {
  plan_revenue: '#6366f1',
  volume_impact: '#3b82f6',
  conversion_impact: '#8b5cf6',
  retention_impact: '#ec4899',
  price_mix_impact: '#f59e0b',
  promo_impact: '#14b8a6',
  actual_revenue: '#22c55e',
}

const LABELS = {
  plan_revenue: 'Plan Revenue',
  volume_impact: 'Volume',
  conversion_impact: 'Conversion',
  retention_impact: 'Retention',
  price_mix_impact: 'Price / Mix',
  promo_impact: 'Promo',
  actual_revenue: 'Actual Revenue',
}

export default function VarianceBridge() {
  const [selectedMonth, setSelectedMonth] = useState(varianceBridge[varianceBridge.length - 1]?.month || '')

  const selected = varianceBridge.find(v => v.month === selectedMonth) || varianceBridge[0]

  const waterfallData = useMemo(() => {
    if (!selected) return []

    let running = selected.plan_revenue
    const steps = [
      { name: 'Plan Revenue', value: selected.plan_revenue, cumulative: selected.plan_revenue, type: 'total' },
    ]

    const impacts = ['volume_impact', 'conversion_impact', 'retention_impact', 'price_mix_impact', 'promo_impact']
    impacts.forEach(key => {
      const val = selected[key]
      steps.push({
        name: LABELS[key],
        value: val,
        start: running,
        cumulative: running + val,
        type: val >= 0 ? 'positive' : 'negative',
      })
      running += val
    })

    steps.push({ name: 'Actual Revenue', value: selected.actual_revenue, cumulative: selected.actual_revenue, type: 'total' })
    return steps
  }, [selected])

  const trendData = varianceBridge.map(v => ({
    month: v.month.slice(2),
    variance: v.total_variance,
    variancePct: v.variance_pct,
  }))

  const impactBreakdown = useMemo(() => {
    if (!selected) return []
    return [
      { name: 'Volume', value: selected.volume_impact, owner: 'Marketing' },
      { name: 'Conversion', value: selected.conversion_impact, owner: 'Growth' },
      { name: 'Retention', value: selected.retention_impact, owner: 'Product / CX' },
      { name: 'Price / Mix', value: selected.price_mix_impact, owner: 'Product / Pricing' },
      { name: 'Promo', value: selected.promo_impact, owner: 'Marketing / Finance' },
    ].sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
  }, [selected])

  const maxImpact = Math.max(...impactBreakdown.map(d => Math.abs(d.value)), 1)

  return (
    <div>
      <div className="metric-grid">
        <div className="metric-card">
          <div className="metric-label">Plan Revenue</div>
          <div className="metric-value">{fmt(selected.plan_revenue)}</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Actual Revenue</div>
          <div className="metric-value">{fmt(selected.actual_revenue)}</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Total Variance</div>
          <div className="metric-value" style={{ color: selected.total_variance >= 0 ? 'var(--green)' : 'var(--red)' }}>
            {selected.total_variance >= 0 ? '+' : ''}{fmt(selected.total_variance)}
          </div>
          <div className={`metric-change ${selected.total_variance >= 0 ? 'positive' : 'negative'}`}>
            {selected.variance_pct >= 0 ? '+' : ''}{selected.variance_pct}%
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Primary Driver</div>
          <div className="metric-value" style={{ fontSize: 18 }}>
            {impactBreakdown[0]?.name}
          </div>
          <div className="metric-change neutral">{impactBreakdown[0]?.owner}</div>
        </div>
      </div>

      <div style={{ marginBottom: 20, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {varianceBridge.map(v => (
          <button
            key={v.month}
            onClick={() => setSelectedMonth(v.month)}
            className={`tab-btn ${selectedMonth === v.month ? 'active' : ''}`}
            style={{ flex: 'none', padding: '6px 14px', fontSize: 12 }}
          >
            {v.month}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="card-title">Variance Bridge: {selected.month}</div>
        <div className="card-desc">Decomposition of plan-to-actual revenue variance by operating driver</div>

        {impactBreakdown.map((d, i) => (
          <div className="bridge-bar" key={i}>
            <div className="bridge-label">{d.name}</div>
            <div
              className="bridge-bar-fill"
              style={{
                width: `${Math.max((Math.abs(d.value) / maxImpact) * 100, 8)}%`,
                maxWidth: '70%',
                background: d.value >= 0 ? 'var(--green-dim)' : 'var(--red-dim)',
                color: d.value >= 0 ? 'var(--green)' : 'var(--red)',
                border: `1px solid ${d.value >= 0 ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`,
              }}
            >
              {d.value >= 0 ? '+' : ''}{fmt(d.value)}
            </div>
            <span className="tag tag-blue" style={{ marginLeft: 8 }}>{d.owner}</span>
          </div>
        ))}
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-title">Monthly Variance Trend</div>
          <div className="chart-container">
            <ResponsiveContainer>
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3d" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#8888a0' }} />
                <YAxis tick={{ fontSize: 11, fill: '#8888a0' }} tickFormatter={v => fmt(v)} />
                <Tooltip
                  contentStyle={{ background: '#1a1a26', border: '1px solid #2a2a3d', borderRadius: 8, fontSize: 12 }}
                  formatter={(v) => fmt(v)}
                />
                <ReferenceLine y={0} stroke="#555" />
                <Bar dataKey="variance" radius={[3, 3, 0, 0]} name="Variance">
                  {trendData.map((d, i) => (
                    <Cell key={i} fill={d.variance >= 0 ? '#22c55e' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Variance % by Month</div>
          <div className="chart-container">
            <ResponsiveContainer>
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3d" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#8888a0' }} />
                <YAxis tick={{ fontSize: 11, fill: '#8888a0' }} tickFormatter={v => `${v}%`} />
                <Tooltip
                  contentStyle={{ background: '#1a1a26', border: '1px solid #2a2a3d', borderRadius: 8, fontSize: 12 }}
                  formatter={(v) => `${v.toFixed(2)}%`}
                />
                <ReferenceLine y={0} stroke="#555" />
                <Bar dataKey="variancePct" radius={[3, 3, 0, 0]} name="Variance %">
                  {trendData.map((d, i) => (
                    <Cell key={i} fill={d.variancePct >= 0 ? '#22c55e' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Monthly Variance Detail</div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Month</th>
              <th className="right">Plan</th>
              <th className="right">Actual</th>
              <th className="right">Volume</th>
              <th className="right">Conversion</th>
              <th className="right">Retention</th>
              <th className="right">Price/Mix</th>
              <th className="right">Promo</th>
              <th className="right">Total Var %</th>
            </tr>
          </thead>
          <tbody>
            {varianceBridge.map((v, i) => (
              <tr key={i}>
                <td style={{ fontFamily: 'var(--font)', color: 'var(--text)' }}>{v.month}</td>
                <td className="right">{fmt(v.plan_revenue)}</td>
                <td className="right">{fmt(v.actual_revenue)}</td>
                <td className="right"><span className={v.volume_impact >= 0 ? 'positive' : 'negative'}>{fmt(v.volume_impact)}</span></td>
                <td className="right"><span className={v.conversion_impact >= 0 ? 'positive' : 'negative'}>{fmt(v.conversion_impact)}</span></td>
                <td className="right"><span className={v.retention_impact >= 0 ? 'positive' : 'negative'}>{fmt(v.retention_impact)}</span></td>
                <td className="right"><span className={v.price_mix_impact >= 0 ? 'positive' : 'negative'}>{fmt(v.price_mix_impact)}</span></td>
                <td className="right"><span className={v.promo_impact >= 0 ? 'positive' : 'negative'}>{fmt(v.promo_impact)}</span></td>
                <td className="right"><span className={v.variance_pct >= 0 ? 'positive' : 'negative'}>{v.variance_pct}%</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
