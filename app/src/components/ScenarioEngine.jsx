// Nicholas Hidalgo - Scenario Engine View

import { useState, useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import scenarios from '../data/scenarios.json'
import assumptions from '../data/assumptions.json'

const fmt = (n) => {
  if (Math.abs(n) >= 1000000) return `$${(n / 1000000).toFixed(2)}M`
  if (Math.abs(n) >= 1000) return `$${(n / 1000).toFixed(1)}K`
  return `$${n.toFixed(0)}`
}

export default function ScenarioEngine() {
  const base = scenarios.paid_social_scenario
  const retention = scenarios.retention_scenario

  const [spendIncrease, setSpendIncrease] = useState(15)
  const [cacDegradation, setCacDegradation] = useState(5)
  const [churnReduction, setChurnReduction] = useState(0.5)
  const [retentionCost, setRetentionCost] = useState(45000)

  const paidScenario = useMemo(() => {
    const ps = assumptions.acquisition.paid_channels.paid_social
    const baseSpend = ps.monthly_spend
    const newSpend = baseSpend * (1 + spendIncrease / 100)
    const incSpend = newSpend - baseSpend

    const baseClicks = baseSpend / ps.cpc
    const newClicks = newSpend / ps.cpc
    const degradedRate = ps.conversion_rate * (1 - cacDegradation / 100)
    const baseConv = baseClicks * ps.conversion_rate
    const newConv = newClicks * degradedRate
    const incConv = Math.floor(newConv - baseConv)
    const newCac = newConv > 0 ? newSpend / newConv : 0

    const prices = assumptions.subscription.pricing
    const mix = assumptions.subscription.plan_mix
    const blendedArpu = mix.annual * prices.annual_effective_monthly + mix.monthly * prices.monthly_price
    const cm = 0.65

    const monthlyContribution = incConv * blendedArpu * cm
    const payback = monthlyContribution > 0 ? incSpend / monthlyContribution : 0

    const baseChurn = assumptions.retention.monthly_churn_rate
    const ltvMonths = 1 / baseChurn
    const ltv = ltvMonths * blendedArpu * cm

    return {
      incSpend: Math.round(incSpend),
      incTraffic: Math.floor(newClicks - baseClicks),
      incConv,
      newCac: Math.round(newCac * 100) / 100,
      monthlyContribution: Math.round(monthlyContribution),
      payback: Math.round(payback * 10) / 10,
      quarterlyRev: Math.round(incConv * blendedArpu * 3),
      ltv: Math.round(ltv),
      ltvCac: newCac > 0 ? Math.round(ltv / newCac * 100) / 100 : 0,
      blendedArpu: Math.round(blendedArpu * 100) / 100,
    }
  }, [spendIncrease, cacDegradation])

  const retScenario = useMemo(() => {
    const prices = assumptions.subscription.pricing
    const mix = assumptions.subscription.plan_mix
    const blendedArpu = mix.annual * prices.annual_effective_monthly + mix.monthly * prices.monthly_price
    const cm = 0.65

    const baseChurn = assumptions.retention.monthly_churn_rate
    const improvedChurn = baseChurn - churnReduction / 100
    const baseLtv = (1 / baseChurn) * blendedArpu * cm
    const improvedLtv = improvedChurn > 0 ? (1 / improvedChurn) * blendedArpu * cm : 0
    const ltvGain = improvedLtv - baseLtv
    const activeBase = 42000
    const improvedLtvMonths = improvedChurn > 0 ? 1 / improvedChurn : 0
    const annualValue = improvedLtvMonths > 0 ? ltvGain * activeBase / improvedLtvMonths : 0
    const annualCost = retentionCost * 12
    const netAnnual = annualValue - annualCost
    const roi = annualCost > 0 ? (netAnnual / annualCost * 100) : 0

    return {
      baseChurn: (baseChurn * 100).toFixed(1),
      improvedChurn: (improvedChurn * 100).toFixed(2),
      baseLtvMonths: Math.round(1 / baseChurn * 10) / 10,
      improvedLtvMonths: Math.round(improvedLtvMonths * 10) / 10,
      ltvGain: Math.round(ltvGain),
      annualValue: Math.round(annualValue),
      annualCost,
      netAnnual: Math.round(netAnnual),
      roi: Math.round(roi),
    }
  }, [churnReduction, retentionCost])

  const comparisonData = [
    {
      name: 'Incremental Monthly Rev',
      paidSocial: paidScenario.monthlyContribution,
      retention: Math.round(retScenario.annualValue / 12),
    },
    {
      name: 'Monthly Cost',
      paidSocial: paidScenario.incSpend,
      retention: retentionCost,
    },
    {
      name: 'Net Monthly',
      paidSocial: paidScenario.monthlyContribution - paidScenario.incSpend,
      retention: Math.round(retScenario.annualValue / 12) - retentionCost,
    },
  ]

  return (
    <div>
      <div className="two-col">
        <div className="card">
          <div className="card-title">Scenario A: Increase Paid Social Spend</div>
          <div className="card-desc">Model the impact of incremental acquisition investment</div>

          <div className="slider-row">
            <div className="slider-label">Spend Increase</div>
            <input type="range" min={5} max={50} step={1} value={spendIncrease} onChange={e => setSpendIncrease(+e.target.value)} />
            <div className="slider-value">+{spendIncrease}%</div>
          </div>

          <div className="slider-row">
            <div className="slider-label">CAC Degradation</div>
            <input type="range" min={0} max={20} step={1} value={cacDegradation} onChange={e => setCacDegradation(+e.target.value)} />
            <div className="slider-value">{cacDegradation}%</div>
          </div>

          <div style={{ marginTop: 20 }}>
            <div className="metric-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              <div className="metric-card">
                <div className="metric-label">Incremental Spend</div>
                <div className="metric-value" style={{ fontSize: 18 }}>{fmt(paidScenario.incSpend)}/mo</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Incremental Conversions</div>
                <div className="metric-value" style={{ fontSize: 18 }}>{paidScenario.incConv}/mo</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Projected CAC</div>
                <div className="metric-value" style={{ fontSize: 18 }}>${paidScenario.newCac}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Payback Period</div>
                <div className="metric-value" style={{ fontSize: 18 }}>{paidScenario.payback} mo</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Monthly Contribution</div>
                <div className="metric-value positive" style={{ fontSize: 18 }}>{fmt(paidScenario.monthlyContribution)}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">LTV:CAC Ratio</div>
                <div className="metric-value" style={{ fontSize: 18, color: paidScenario.ltvCac >= 3 ? 'var(--green)' : 'var(--amber)' }}>
                  {paidScenario.ltvCac}x
                </div>
              </div>
            </div>
          </div>

          <div className="section-title">Sensitivity: Retention Impact</div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Retention Adj.</th>
                <th className="right">Churn Rate</th>
                <th className="right">Avg Lifetime</th>
                <th className="right">Est. LTV</th>
                <th className="right">LTV:CAC</th>
              </tr>
            </thead>
            <tbody>
              {base.sensitivity.map((s, i) => (
                <tr key={i}>
                  <td>{s.retention_adjustment >= 0 ? '+' : ''}{(s.retention_adjustment * 100).toFixed(1)}pp</td>
                  <td className="right">{(s.adjusted_monthly_churn * 100).toFixed(1)}%</td>
                  <td className="right">{s.avg_lifetime_months} mo</td>
                  <td className="right">{fmt(s.estimated_ltv)}</td>
                  <td className="right">
                    <span className={s.ltv_to_cac >= 3 ? 'tag tag-green' : s.ltv_to_cac >= 2 ? 'tag tag-amber' : 'tag tag-red'}>
                      {s.ltv_to_cac}x
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card-title">Scenario B: Retention Improvement Initiative</div>
          <div className="card-desc">Model the long-term value of reducing monthly churn</div>

          <div className="slider-row">
            <div className="slider-label">Churn Reduction</div>
            <input type="range" min={0.1} max={2.0} step={0.1} value={churnReduction} onChange={e => setChurnReduction(+e.target.value)} />
            <div className="slider-value">-{churnReduction.toFixed(1)}pp</div>
          </div>

          <div className="slider-row">
            <div className="slider-label">Monthly Cost</div>
            <input type="range" min={10000} max={150000} step={5000} value={retentionCost} onChange={e => setRetentionCost(+e.target.value)} />
            <div className="slider-value">{fmt(retentionCost)}</div>
          </div>

          <div style={{ marginTop: 20 }}>
            <div className="metric-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              <div className="metric-card">
                <div className="metric-label">Current Churn</div>
                <div className="metric-value" style={{ fontSize: 18 }}>{retScenario.baseChurn}%</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Target Churn</div>
                <div className="metric-value positive" style={{ fontSize: 18 }}>{retScenario.improvedChurn}%</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Avg Lifetime Gain</div>
                <div className="metric-value" style={{ fontSize: 18 }}>
                  {retScenario.baseLtvMonths} → {retScenario.improvedLtvMonths} mo
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-label">LTV Gain / Member</div>
                <div className="metric-value positive" style={{ fontSize: 18 }}>+{fmt(retScenario.ltvGain)}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Annual Net Value</div>
                <div className="metric-value" style={{ fontSize: 18, color: retScenario.netAnnual >= 0 ? 'var(--green)' : 'var(--red)' }}>
                  {fmt(retScenario.netAnnual)}
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-label">ROI</div>
                <div className="metric-value" style={{ fontSize: 18, color: retScenario.roi >= 100 ? 'var(--green)' : 'var(--amber)' }}>
                  {retScenario.roi}%
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Scenario Comparison</div>
        <div className="card-desc">Side-by-side financial impact of both investment options</div>
        <div className="chart-container">
          <ResponsiveContainer>
            <BarChart data={comparisonData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3d" />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#8888a0' }} tickFormatter={v => fmt(v)} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#8888a0' }} width={140} />
              <Tooltip
                contentStyle={{ background: '#1a1a26', border: '1px solid #2a2a3d', borderRadius: 8, fontSize: 12 }}
                formatter={(v) => fmt(v)}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="paidSocial" fill="#3b82f6" radius={[0, 3, 3, 0]} name="Paid Social +15%" barSize={20} />
              <Bar dataKey="retention" fill="#22c55e" radius={[0, 3, 3, 0]} name="Retention Initiative" barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Recommendation Framework</div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Dimension</th>
              <th>Paid Social Increase</th>
              <th>Retention Initiative</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ fontFamily: 'var(--font)', fontWeight: 500, color: 'var(--text)' }}>Time to Impact</td>
              <td>Immediate (same quarter)</td>
              <td>{retention.ramp_months} month ramp</td>
            </tr>
            <tr>
              <td style={{ fontFamily: 'var(--font)', fontWeight: 500, color: 'var(--text)' }}>Payback</td>
              <td>{paidScenario.payback} months</td>
              <td>Compounds over base</td>
            </tr>
            <tr>
              <td style={{ fontFamily: 'var(--font)', fontWeight: 500, color: 'var(--text)' }}>Risk Profile</td>
              <td><span className="tag tag-amber">Medium</span> CAC degradation at scale</td>
              <td><span className="tag tag-green">Lower</span> Structural improvement</td>
            </tr>
            <tr>
              <td style={{ fontFamily: 'var(--font)', fontWeight: 500, color: 'var(--text)' }}>Strategic Value</td>
              <td>Top-funnel growth</td>
              <td>Long-term value creation</td>
            </tr>
            <tr>
              <td style={{ fontFamily: 'var(--font)', fontWeight: 500, color: 'var(--text)' }}>Dependencies</td>
              <td>Channel capacity, creative fatigue</td>
              <td>Product/CX execution, member engagement</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
