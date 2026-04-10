-- Nicholas Hidalgo
-- Scenario analysis: incremental investment evaluation

WITH channel_baseline AS (
    SELECT
        channel,
        AVG(spend) AS avg_monthly_spend,
        AVG(cac) AS avg_cac,
        AVG(conversion_rate) AS avg_conversion_rate,
        SUM(new_subscribers) AS total_new_subs,
        SUM(spend) AS total_spend
    FROM {{ ref('stg_channels') }}
    WHERE month >= '2025-01'
    GROUP BY channel
),

channel_efficiency AS (
    SELECT
        channel,
        avg_monthly_spend,
        avg_cac,
        avg_conversion_rate,
        total_new_subs,
        total_spend,
        CASE WHEN total_spend > 0
             THEN ROUND(total_new_subs::numeric / (total_spend / 1000), 2)
             ELSE 0
        END AS subs_per_1k_spend,
        RANK() OVER (ORDER BY avg_cac ASC) AS cac_rank
    FROM channel_baseline
    WHERE channel != 'organic'
)

SELECT
    channel,
    avg_monthly_spend,
    avg_cac,
    avg_conversion_rate,
    subs_per_1k_spend,
    cac_rank,
    ROUND(avg_monthly_spend * 0.15, 2) AS incremental_15pct_spend,
    ROUND(avg_monthly_spend * 0.15 / avg_cac, 0) AS estimated_incremental_subs,
    ROUND(avg_monthly_spend * 0.15 / avg_cac * 26.95 * 0.65, 2) AS estimated_monthly_contribution
FROM channel_efficiency
ORDER BY cac_rank
