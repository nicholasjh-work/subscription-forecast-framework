-- Nicholas Hidalgo
-- Staging layer: marketing channel performance

SELECT
    month,
    channel,
    traffic,
    conversions,
    new_subscribers,
    spend,
    cac,
    gross_revenue,
    CASE WHEN traffic > 0
         THEN ROUND(conversions::numeric / traffic, 4)
         ELSE 0
    END AS conversion_rate
FROM raw.channel_performance
