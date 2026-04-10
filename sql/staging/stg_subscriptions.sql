-- Nicholas Hidalgo
-- Staging layer: monthly subscription summary

SELECT
    month,
    traffic,
    conversions,
    new_subscribers,
    plan_annual,
    plan_monthly,
    gross_revenue,
    beginning_active,
    churned,
    reactivated,
    ending_active,
    recurring_revenue,
    total_spend,
    CASE WHEN ending_active > 0
         THEN ROUND(recurring_revenue / ending_active, 2)
         ELSE 0
    END AS arpu,
    CASE WHEN beginning_active > 0
         THEN ROUND(churned::numeric / beginning_active, 4)
         ELSE 0
    END AS churn_rate
FROM raw.monthly_summary
