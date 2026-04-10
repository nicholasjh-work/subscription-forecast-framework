-- Nicholas Hidalgo
-- Staging layer: raw subscription cohort intake

SELECT
    cohort_month,
    observation_month,
    months_since_acquisition,
    starting_members,
    active_members,
    retention_rate,
    revenue,
    plan_type
FROM raw.subscription_cohorts
WHERE starting_members > 0
