// Nicholas Hidalgo - Executive Memo View

import monthlySummary from '../data/monthly_summary.json'
import forecastVersions from '../data/forecast_versions.json'
import varianceBridge from '../data/variance_bridge.json'
import scenarios from '../data/scenarios.json'

const fmt = (n) => {
  if (Math.abs(n) >= 1000000) return `$${(n / 1000000).toFixed(2)}M`
  if (Math.abs(n) >= 1000) return `$${(n / 1000).toFixed(1)}K`
  return `$${n.toFixed(0)}`
}

export default function ExecutiveMemo() {
  const latest = monthlySummary[monthlySummary.length - 1]
  const months2025 = monthlySummary.filter(m => m.month.startsWith('2025'))
  const ytdRevenue = months2025.reduce((s, m) => s + m.gross_revenue, 0)
  const ytdNewSubs = months2025.reduce((s, m) => s + m.new_subscribers, 0)

  const budgets = forecastVersions.filter(f => f.version === 'budget')
  const ytdBudget = budgets.reduce((s, f) => s + f.forecast_revenue, 0)
  const ytdVariance = ytdRevenue - ytdBudget
  const ytdVariancePct = ytdBudget > 0 ? (ytdVariance / ytdBudget * 100).toFixed(1) : 0

  const latestBridge = varianceBridge[varianceBridge.length - 1]
  const ps = scenarios.paid_social_scenario
  const ret = scenarios.retention_scenario

  const avgChurn = months2025.reduce((s, m) => {
    const rate = m.beginning_active > 0 ? m.churned / m.beginning_active : 0
    return s + rate
  }, 0) / months2025.length

  return (
    <div className="card memo-container">
      <div className="memo-header">
        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>
          Monthly Financial Planning Review
        </div>
        <div className="memo-date">December 2025 Close / January 2026 Planning Cycle</div>
        <div className="memo-to">To: Senior Leadership / FP&A</div>
        <div className="memo-to">From: Business Analytics (Finance)</div>
      </div>

      <h2>Summary</h2>
      <p>
        We ended December 2025 with {fmt(latest.ending_active).replace('$', '')} active members and {fmt(latest.recurring_revenue)} in
        monthly recurring revenue. Year-to-date gross revenue came in at {fmt(ytdRevenue)}, which
        is {fmt(Math.abs(ytdVariance))} {ytdVariance >= 0 ? 'above' : 'below'} the annual budget
        ({ytdVariancePct}% variance). The rolling forecast tightened accuracy through the year as we
        incorporated actuals and revised our assumptions quarterly.
      </p>

      <h2>What Happened</h2>
      <p>
        Q1 performed above expectations, driven by stronger-than-planned January acquisition (seasonal
        tailwind plus improved paid search efficiency). Q2 and Q3 tracked closer to plan, with some
        softness in conversion rates during the summer months. Q4 closed strong with holiday campaign
        performance exceeding forecast by a modest margin.
      </p>
      <p>
        The most consistent variance driver across the year was volume. Traffic came in
        below budget in 5 of 12 months, which flowed through to subscriber acquisition. When volume
        missed, conversion rate partially offset the gap in months where Growth was running A/B tests
        on the funnel.
      </p>

      <h2>Forecast Accuracy</h2>
      <p>
        Budget MAPE averaged in the mid-single digits across the year, consistent with the level of
        uncertainty typical in an annual plan. The rolling forecast improved materially in Q2 onward once
        we began incorporating Q1 actuals and revising channel-level assumptions. This confirms the value
        of the rolling forecast cadence and argues for continuing the monthly refresh cycle into 2026.
      </p>
      <p>
        The budget showed a persistent positive bias (plan above actuals in most months), which suggests
        the initial assumptions were slightly optimistic on conversion and retention. For the 2026 budget,
        I recommend grounding the baseline in trailing-six-month actuals rather than projecting from the
        prior-year Q4 run rate.
      </p>

      <h2>Key Risks</h2>
      <ul>
        <li>
          Monthly churn averaged {(avgChurn * 100).toFixed(1)}% through 2025. This is within acceptable
          range but leaves limited room if acquisition efficiency degrades. A 50bp increase in churn
          on the current base would cost approximately {fmt(latest.ending_active * 0.005 * 27)} per month
          in lost recurring revenue.
        </li>
        <li>
          Paid social CAC has been stable at ~${ps.base_cac}, but increasing spend by {(ps.incremental_monthly_spend / ps.base_monthly_spend * 100).toFixed(0)}%
          would push projected CAC to ${ps.projected_cac} due to diminishing marginal returns. Scale
          requires monitoring creative refresh velocity and audience saturation.
        </li>
        <li>
          Annual plan renewal cohorts from January 2025 hit their 12-month renewal window in January 2026.
          The renewal rate assumption (78%) should be validated against the actual January cohort behavior
          before locking the Q1 rolling forecast.
        </li>
      </ul>

      <h2>Strategic Tradeoffs</h2>
      <p>
        We modeled two investment scenarios for the upcoming planning cycle:
      </p>

      <h3>Option A: Increase Paid Social Spend (+15%)</h3>
      <p>
        Adding {fmt(ps.incremental_monthly_spend)}/month in paid social generates an
        estimated {ps.incremental_monthly_conversions} incremental conversions per month
        at a projected CAC of ${ps.projected_cac}. Payback
        is {ps.payback_months} months. LTV:CAC remains above 3x under base retention assumptions
        but drops below the threshold if churn increases by 100bp. This option delivers immediate
        top-funnel impact but carries channel saturation risk.
      </p>

      <h3>Option B: Retention Improvement Initiative</h3>
      <p>
        Reducing monthly churn by 50bp (from {(ret.current_monthly_churn * 100).toFixed(1)}%
        to {(ret.target_monthly_churn * 100).toFixed(1)}%) extends average member lifetime
        from {ret.base_avg_lifetime_months} to {ret.improved_avg_lifetime_months} months and
        generates {fmt(ret.ltv_gain_per_member)} in incremental LTV per member. At an implementation
        cost of {fmt(ret.implementation_cost_monthly)}/month, net annual value is approximately {fmt(ret.annual_value_at_scale - ret.implementation_cost_monthly * 12)}.
        This option takes longer to materialize but creates structural value that compounds.
      </p>

      <h2>Recommendation</h2>
      <p>
        Fund both initiatives, but phase them. Start the retention initiative immediately since the
        value compounds with time and the downside risk is lower. Authorize the paid social increase
        for Q2 after we validate the January renewal cohort and confirm the retention baseline is stable.
        This sequences investment in a way that de-risks the acquisition spend by first shoring up the
        base we are acquiring into.
      </p>
      <p>
        For the 2026 budget, I recommend adopting the rolling forecast methodology as the primary
        planning instrument, with the annual budget serving as a guardrail rather than a target. This
        aligns with the variance patterns we observed in 2025, where the rolling forecast consistently
        outperformed the static budget in accuracy.
      </p>

      <h2>Next Steps</h2>
      <ul>
        <li>Validate January 2025 cohort renewal behavior against the 78% assumption before locking Q1 2026 rolling forecast</li>
        <li>Finalize retention initiative scope with Product and Member Experience by mid-January</li>
        <li>Build the 2026 budget baseline using trailing-six-month actuals for all channel-level assumptions</li>
        <li>Prepare paid social expansion business case for Q2 budget review, contingent on Q1 retention results</li>
      </ul>

      <div style={{ marginTop: 40, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          This analysis was built using a driver-based forecasting framework with cohort-level retention modeling,
          three planning layers (budget, rolling forecast, actuals), and scenario simulation. SQL transformation
          logic follows a staging / intermediate / mart pattern. All assumptions are documented and version-controlled.
        </p>
      </div>
    </div>
  )
}
