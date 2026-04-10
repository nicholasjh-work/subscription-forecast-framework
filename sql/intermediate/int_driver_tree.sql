-- Nicholas Hidalgo
-- Driver tree: operational metrics to financial outcomes

SELECT
    s.month,
    s.traffic,
    s.conversions,
    CASE WHEN s.traffic > 0
         THEN ROUND(s.conversions::numeric / s.traffic, 4)
         ELSE 0
    END AS blended_conversion_rate,
    s.new_subscribers,
    s.plan_annual,
    s.plan_monthly,
    CASE WHEN s.new_subscribers > 0
         THEN ROUND(s.plan_annual::numeric / s.new_subscribers, 4)
         ELSE 0
    END AS annual_mix_pct,
    s.gross_revenue,
    s.beginning_active,
    s.churned,
    s.churn_rate,
    s.reactivated,
    s.ending_active,
    s.ending_active - s.beginning_active AS net_member_change,
    s.recurring_revenue,
    s.arpu,
    s.total_spend,
    CASE WHEN s.new_subscribers > 0
         THEN ROUND(s.total_spend / s.new_subscribers, 2)
         ELSE 0
    END AS blended_cac,
    CASE WHEN s.total_spend > 0
         THEN ROUND(s.gross_revenue / s.total_spend, 2)
         ELSE 0
    END AS roas
FROM {{ ref('stg_subscriptions') }} s
ORDER BY s.month
