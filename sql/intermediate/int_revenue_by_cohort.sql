-- Nicholas Hidalgo
-- Cohort-level revenue and LTV calculation

SELECT
    cohort_month,
    plan_type,
    MAX(CASE WHEN months_since_acquisition = 0 THEN starting_members END) AS acquired,
    MAX(months_since_acquisition) AS max_observed_age,
    SUM(revenue) AS total_cohort_revenue,
    CASE WHEN MAX(CASE WHEN months_since_acquisition = 0 THEN starting_members END) > 0
         THEN ROUND(
             SUM(revenue)::numeric /
             MAX(CASE WHEN months_since_acquisition = 0 THEN starting_members END),
             2
         )
         ELSE 0
    END AS revenue_per_acquired_member,
    MIN(CASE WHEN active_members::numeric / NULLIF(starting_members, 0) < 0.50
             THEN months_since_acquisition END) AS months_to_50pct_retention
FROM {{ ref('stg_cohorts') }}
GROUP BY cohort_month, plan_type
ORDER BY cohort_month, plan_type
