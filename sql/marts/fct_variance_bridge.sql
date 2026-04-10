-- Nicholas Hidalgo
-- Variance bridge: plan to actual decomposition by driver

SELECT
    month,
    plan_revenue,
    volume_impact,
    conversion_impact,
    retention_impact,
    price_mix_impact,
    promo_impact,
    actual_revenue,
    total_variance,
    variance_pct,
    CASE
        WHEN ABS(volume_impact) >= ABS(conversion_impact)
             AND ABS(volume_impact) >= ABS(retention_impact)
             AND ABS(volume_impact) >= ABS(price_mix_impact)
             AND ABS(volume_impact) >= ABS(promo_impact)
        THEN 'Volume'
        WHEN ABS(conversion_impact) >= ABS(retention_impact)
             AND ABS(conversion_impact) >= ABS(price_mix_impact)
             AND ABS(conversion_impact) >= ABS(promo_impact)
        THEN 'Conversion'
        WHEN ABS(retention_impact) >= ABS(price_mix_impact)
             AND ABS(retention_impact) >= ABS(promo_impact)
        THEN 'Retention'
        WHEN ABS(price_mix_impact) >= ABS(promo_impact)
        THEN 'Price / Mix'
        ELSE 'Promo'
    END AS primary_driver
FROM raw.variance_bridge
ORDER BY month
