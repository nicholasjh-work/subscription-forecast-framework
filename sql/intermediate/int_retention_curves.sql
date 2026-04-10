-- Nicholas Hidalgo
-- Retention curve analysis by cohort vintage and plan type

WITH cohort_base AS (
    SELECT
        cohort_month,
        plan_type,
        SUM(CASE WHEN months_since_acquisition = 0 THEN starting_members ELSE 0 END) AS initial_members
    FROM {{ ref('stg_cohorts') }}
    GROUP BY cohort_month, plan_type
)

SELECT
    c.cohort_month,
    c.plan_type,
    c.months_since_acquisition,
    c.active_members,
    cb.initial_members,
    CASE WHEN cb.initial_members > 0
         THEN ROUND(c.active_members::numeric / cb.initial_members, 4)
         ELSE 0
    END AS cumulative_retention,
    c.revenue,
    SUM(c.revenue) OVER (
        PARTITION BY c.cohort_month, c.plan_type
        ORDER BY c.months_since_acquisition
    ) AS cumulative_revenue
FROM {{ ref('stg_cohorts') }} c
JOIN cohort_base cb
    ON c.cohort_month = cb.cohort_month
    AND c.plan_type = cb.plan_type
ORDER BY c.cohort_month, c.plan_type, c.months_since_acquisition
