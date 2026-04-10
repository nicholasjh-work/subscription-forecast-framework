// Nicholas Hidalgo - Driver Tree View

import { useMemo } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts'
import monthlySummary from '../data/monthly_summary.json'
import channelPerformance from '../data/channel_performance.json'
import driverOwnership from '../data/driver_ownership.json'

const fmt = (n) => {
  if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`
  if (n >= 1000) return `$${(n / 1000).toFixed(0)}K`
  return `$${n.toFixed(0)}`
}

const fmtN = (n) => {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`
  return n.toString()
}

const pct = (n) => `${(n * 100).toFixed(1)}%`

export default function DriverTree() {
  const latest = monthlySummary[monthlySummary.length - 1]
  const prev = monthlySummary[monthlySummary.length - 2]

  const latestChannels = useMemo(() => {
    return channelPerformance.filter(c => c.month === latest.month)
  }, [latest.month])

  const channelSummary = useMemo(() => {
    const months2025 = channelPerformance.filter(c => c.month >= '2025-01')
    const grouped = {}
    months2025.forEach(c => {
      if (!grouped[c.channel]) grouped[c.channel] = { channel: c.channel, traffic: 0, conversions: 0, spend: 0, revenue: 0 }
      grouped[c.channel].traffic += c.traffic
      grouped[c.channel].conversions += c.conversions
      grouped[c.channel].spend += c.spend
      grouped[c.channel].revenue += c.gross_revenue
    })
    return Object.values(grouped).map(g => ({
      ...g,
      cac: g.spend > 0 ? (g.spend / g.conversions).toFixed(0) : '0',
      convRate: g.traffic > 0 ? ((g.conversions / g.traffic) * 100).toFixed(2) : '0',
    }))
  }, [])

  const trendData = monthlySummary.map(m => ({
    month: m.month.slice(2),
    active: m.ending_active,
    new: m.new_subscribers,
    churned: m.churned,
    revenue: m.recurring_revenue,
  }))

  const churnRate = latest.beginning_active > 0 ? latest.churned / latest.beginning_active : 0
  const convRate = latest.traffic > 0 ? latest.conversions / latest.traffic : 0
  const annualMix = latest.new_subscribers > 0 ? latest.plan_annual / latest.new_subscribers : 0

  const DRIVERS = [
    { label: 'Monthly Traffic', value: fmtN(latest.traffic), owner: 'Marketing', indent: 0 },
    { label: 'Blended Conversion Rate', value: pct(convRate), owner: 'Growth', indent: 1 },
    { label: 'New Subscribers', value: fmtN(latest.new_subscribers), owner: 'Growth / Marketing', indent: 1 },
    { label: 'Plan Mix (Annual)', value: pct(annualMix), owner: 'Product / Pricing', indent: 2 },
    { label: 'Gross Revenue', value: fmt(latest.gross_revenue), owner: 'Finance', indent: 2 },
    { label: 'Beginning Active', value: fmtN(latest.beginning_active), owner: 'Finance', indent: 0 },
    { label: 'Monthly Churn', value: `${fmtN(latest.churned)} (${pct(churnRate)})`, owner: 'Product / CX', indent: 1 },
    { label: 'Reactivations', value: fmtN(latest.reactivated), owner: 'Growth / Lifecycle', indent: 1 },
    { label: 'Ending Active Members', value: fmtN(latest.ending_active), owner: 'Finance', indent: 1 },
    { label: 'Recurring Revenue', value: fmt(latest.recurring_revenue), owner: 'Finance', indent: 2 },
  ]

  return (
    <div>
      <div className="metric-grid">
        <div className="metric-card">
          <div className="metric-label">Active Members</div>
          <div className="metric-value">{fmtN(latest.ending_active)}</div>
          <div className={`metric-change ${latest.ending_active > prev.ending_active ? 'positive' : 'negative'}`}>
            {latest.ending_active > prev.ending_active ? '+' : ''}{fmtN(latest.ending_active - prev.ending_active)} MoM
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Recurring Revenue</div>
          <div className="metric-value">{fmt(latest.recurring_revenue)}</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Monthly Churn Rate</div>
          <div className="metric-value">{pct(churnRate)}</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Blended CAC</div>
          <div className="metric-value">{latest.new_subscribers > 0 ? `$${(latest.total_spend / latest.new_subscribers).toFixed(0)}` : '$0'}</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Conversion Rate</div>
          <div className="metric-value">{pct(convRate)}</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Annual Plan Mix</div>
          <div className="metric-value">{pct(annualMix)}</div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Revenue Driver Tree</div>
        <div className="card-desc">Operational drivers that explain financial outcomes ({latest.month})</div>
        {DRIVERS.map((d, i) => (
          <div key={i}>
            {i > 0 && i !== 5 && <div className="driver-connector" style={{ marginLeft: d.indent * 28 + 24 }} />}
            {i === 5 && <div style={{ height: 16 }} />}
            <div className={`driver-node driver-indent-${d.indent}`}>
              <div className="driver-node-label">{d.label}</div>
              <div className="driver-node-value">{d.value}</div>
              <div className="driver-node-owner">{d.owner}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-title">Active Member Trend</div>
          <div className="chart-container">
            <ResponsiveContainer>
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3d" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#8888a0' }} interval={2} />
                <YAxis tick={{ fontSize: 11, fill: '#8888a0' }} tickFormatter={v => fmtN(v)} />
                <Tooltip
                  contentStyle={{ background: '#1a1a26', border: '1px solid #2a2a3d', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: '#e8e8ef' }}
                />
                <Area type="monotone" dataKey="active" stroke="#6366f1" fill="rgba(99,102,241,0.15)" strokeWidth={2} name="Active" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-title">New vs Churned</div>
          <div className="chart-container">
            <ResponsiveContainer>
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3d" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#8888a0' }} interval={2} />
                <YAxis tick={{ fontSize: 11, fill: '#8888a0' }} tickFormatter={v => fmtN(v)} />
                <Tooltip
                  contentStyle={{ background: '#1a1a26', border: '1px solid #2a2a3d', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: '#e8e8ef' }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="new" fill="#22c55e" radius={[3, 3, 0, 0]} name="New Subs" />
                <Bar dataKey="churned" fill="#ef4444" radius={[3, 3, 0, 0]} name="Churned" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Channel Performance (2025 YTD)</div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Channel</th>
              <th className="right">Traffic</th>
              <th className="right">Conv. Rate</th>
              <th className="right">New Subs</th>
              <th className="right">Spend</th>
              <th className="right">CAC</th>
              <th className="right">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {channelSummary.map(c => (
              <tr key={c.channel}>
                <td style={{ fontFamily: 'var(--font)', fontWeight: 500, color: 'var(--text)' }}>{c.channel.replace('_', ' ')}</td>
                <td className="right">{parseInt(c.traffic).toLocaleString()}</td>
                <td className="right">{c.convRate}%</td>
                <td className="right">{parseInt(c.conversions).toLocaleString()}</td>
                <td className="right">{c.spend > 0 ? fmt(c.spend) : '--'}</td>
                <td className="right">{c.spend > 0 ? `$${c.cac}` : '--'}</td>
                <td className="right">{fmt(c.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <div className="card-title">Driver Ownership Matrix</div>
        <div className="card-desc">Who owns which operating lever and at what cadence</div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Driver</th>
              <th>Owner</th>
              <th>Metric</th>
              <th>Review Cadence</th>
            </tr>
          </thead>
          <tbody>
            {driverOwnership.map((d, i) => (
              <tr key={i}>
                <td style={{ fontFamily: 'var(--font)', fontWeight: 500, color: 'var(--text)' }}>{d.driver}</td>
                <td><span className="tag tag-blue">{d.owner}</span></td>
                <td>{d.metric}</td>
                <td>{d.cadence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
