-- Nicholas Hidalgo
-- Forecast vs actuals: budget, rolling forecast, and actual comparison

WITH pivoted AS (
    SELECT
        month,
        MAX(CASE WHEN version = 'budget' THEN forecast_revenue END) AS budget_revenue,
        MAX(CASE WHEN version = 'budget' THEN forecast_new_subs END) AS budget_new_subs,
        MAX(CASE WHEN version = 'budget' THEN forecast_ending_active END) AS budget_ending_active,
        MAX(CASE WHEN version = 'rolling_forecast' THEN forecast_revenue END) AS rolling_revenue,
        MAX(CASE WHEN version = 'rolling_forecast' THEN forecast_new_subs END) AS rolling_new_subs,
        MAX(CASE WHEN version = 'rolling_forecast' THEN forecast_ending_active END) AS rolling_ending_active,
        MAX(CASE WHEN version = 'actual' THEN forecast_revenue END) AS actual_revenue,
        MAX(CASE WHEN version = 'actual' THEN forecast_new_subs END) AS actual_new_subs,
        MAX(CASE WHEN version = 'actual' THEN forecast_ending_active END) AS actual_ending_active
    FROM raw.forecast_versions
    GROUP BY month
)

SELECT
    month,
    budget_revenue,
    rolling_revenue,
    actual_revenue,
    actual_revenue - budget_revenue AS budget_variance,
    CASE WHEN budget_revenue > 0
         THEN ROUND((actual_revenue - budget_revenue) / budget_revenue * 100, 2)
         ELSE 0
    END AS budget_variance_pct,
    actual_revenue - rolling_revenue AS rolling_variance,
    CASE WHEN rolling_revenue > 0
         THEN ROUND((actual_revenue - rolling_revenue) / rolling_revenue * 100, 2)
         ELSE 0
    END AS rolling_variance_pct,
    budget_new_subs,
    rolling_new_subs,
    actual_new_subs,
    budget_ending_active,
    rolling_ending_active,
    actual_ending_active,
    ABS(actual_revenue - budget_revenue) / NULLIF(actual_revenue, 0) * 100 AS budget_mape,
    ABS(actual_revenue - rolling_revenue) / NULLIF(actual_revenue, 0) * 100 AS rolling_mape
FROM pivoted
ORDER BY month
