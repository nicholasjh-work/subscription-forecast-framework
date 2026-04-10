# Nicholas Hidalgo
# Synthetic data generator for driver-based subscription forecasting framework

import json
import random
from pathlib import Path
from dataclasses import dataclass

random.seed(42)

BASE_DIR = Path(__file__).parent
OUTPUT_DIR = BASE_DIR.parent / "app" / "src" / "data"

with open(BASE_DIR / "assumptions.json") as f:
    CONFIG = json.load(f)

CHANNELS = ["organic", "paid_social", "paid_search", "affiliate", "influencer"]
MONTHS = [f"{y}-{m:02d}" for y in [2024, 2025] for m in range(1, 13)]


@dataclass
class ChannelMonth:
    month: str
    channel: str
    traffic: int
    conversions: int
    new_subs: int
    plan_annual: int
    plan_monthly: int
    spend: float
    cac: float
    gross_revenue: float


def season(month_str: str) -> float:
    return CONFIG["seasonality"]["monthly_factors"][month_str[5:7]]


def gen_channel_traffic(month_str: str, channel: str, month_idx: int) -> int:
    s = season(month_str)
    if channel == "organic":
        base = CONFIG["acquisition"]["organic_traffic_monthly_base"]
        g = CONFIG["acquisition"]["organic_growth_rate_monthly"]
        return int(base * (1 + g) ** month_idx * s * random.uniform(0.94, 1.06))
    ch = CONFIG["acquisition"]["paid_channels"][channel]
    return int((ch["monthly_spend"] / ch["cpc"]) * s * random.uniform(0.92, 1.08))


def gen_conversions(traffic: int, channel: str) -> int:
    rate = CONFIG["acquisition"]["organic_conversion_rate"] if channel == "organic" else CONFIG["acquisition"]["paid_channels"][channel]["conversion_rate"]
    return int(traffic * rate * random.uniform(0.93, 1.07))


def split_plans(n: int) -> tuple[int, int]:
    a = int(n * CONFIG["subscription"]["plan_mix"]["annual"] * random.uniform(0.95, 1.05))
    return a, n - a


def new_sub_revenue(annual: int, monthly: int, month_str: str) -> float:
    p = CONFIG["subscription"]["pricing"]
    pr = CONFIG["subscription"]["promo_rate"]
    pd = CONFIG["subscription"]["promo_discount_pct"]
    heavy = int(month_str[5:7]) in [1, 11, 12]
    eff_promo = pr * (1.5 if heavy else 1.0)
    return round(
        annual * p["annual_price"] * (1 - eff_promo * pd) +
        monthly * p["monthly_price"] * (1 - eff_promo * pd), 2
    )


def channel_spend(channel: str, month_str: str) -> float:
    if channel == "organic":
        return 0.0
    ch = CONFIG["acquisition"]["paid_channels"][channel]
    return round(ch["monthly_spend"] * season(month_str) * random.uniform(0.95, 1.05), 2)


def generate_channel_data() -> list[ChannelMonth]:
    records = []
    for i, month in enumerate(MONTHS):
        for ch in CHANNELS:
            traffic = gen_channel_traffic(month, ch, i)
            conv = gen_conversions(traffic, ch)
            annual, monthly = split_plans(conv)
            rev = new_sub_revenue(annual, monthly, month)
            spend = channel_spend(ch, month)
            cac = round(spend / conv, 2) if conv > 0 and ch != "organic" else 0.0
            records.append(ChannelMonth(month, ch, traffic, conv, conv, annual, monthly, spend, cac, rev))
    return records


def build_member_model(channel_data: list[ChannelMonth]) -> list[dict]:
    new_by_month = {}
    for r in channel_data:
        new_by_month[r.month] = new_by_month.get(r.month, 0) + r.new_subs

    cohorts = {}
    monthly_output = []
    cumulative_churned_pool = 0
    prices = CONFIG["subscription"]["pricing"]
    plan_mix_annual = CONFIG["subscription"]["plan_mix"]["annual"]

    for i, month in enumerate(MONTHS):
        raw_new = new_by_month.get(month, 0)
        scaled_new = int(raw_new * 0.12)
        cohorts[month] = {"initial": scaled_new, "active": scaled_new}

        total_churned_this_month = 0
        total_active = 0

        for cohort_month, cohort in cohorts.items():
            age = (int(month[:4]) - int(cohort_month[:4])) * 12 + int(month[5:7]) - int(cohort_month[5:7])
            if age == 0:
                total_active += cohort["active"]
                continue

            monthly_curve = CONFIG["retention"]["monthly_retention_curve"]
            annual_curve = CONFIG["retention"]["annual_retention_curve"]

            annual_share = int(cohort["active"] * plan_mix_annual)
            monthly_share = cohort["active"] - annual_share

            a_idx = min(age, len(annual_curve) - 1)
            a_prev = min(age - 1, len(annual_curve) - 1)
            a_rate = (annual_curve[a_idx] / annual_curve[a_prev]) if annual_curve[a_prev] > 0 else 0.95
            a_rate = min(a_rate * random.uniform(0.97, 1.02), 1.0)

            m_idx = min(age, len(monthly_curve) - 1)
            m_prev = min(age - 1, len(monthly_curve) - 1)
            m_rate = (monthly_curve[m_idx] / monthly_curve[m_prev]) if monthly_curve[m_prev] > 0 else 0.90
            m_rate = min(m_rate * random.uniform(0.96, 1.03), 1.0)

            retained_annual = int(annual_share * a_rate)
            retained_monthly = int(monthly_share * m_rate)
            retained = retained_annual + retained_monthly
            churned = cohort["active"] - retained

            total_churned_this_month += max(churned, 0)
            cohort["active"] = max(retained, 0)
            total_active += cohort["active"]

        cumulative_churned_pool += total_churned_this_month
        reactivated = int(cumulative_churned_pool * CONFIG["retention"]["reactivation_rate_monthly"] * 0.15 * random.uniform(0.7, 1.3))
        cumulative_churned_pool -= reactivated
        total_active += reactivated

        annual_active = int(total_active * plan_mix_annual)
        monthly_active = total_active - annual_active
        recurring_rev = round(
            annual_active * prices["annual_effective_monthly"] +
            monthly_active * prices["monthly_price"], 2
        )

        gross_rev = sum(r.gross_revenue for r in channel_data if r.month == month)

        monthly_output.append({
            "month": month,
            "traffic": sum(r.traffic for r in channel_data if r.month == month),
            "conversions": sum(r.conversions for r in channel_data if r.month == month),
            "new_subscribers": scaled_new,
            "plan_annual": int(scaled_new * plan_mix_annual),
            "plan_monthly": scaled_new - int(scaled_new * plan_mix_annual),
            "gross_revenue": round(gross_rev * 0.12, 2),
            "beginning_active": total_active - scaled_new + total_churned_this_month - reactivated,
            "churned": total_churned_this_month,
            "reactivated": reactivated,
            "ending_active": total_active,
            "recurring_revenue": recurring_rev,
            "total_spend": round(sum(r.spend for r in channel_data if r.month == month), 2)
        })

    return monthly_output


def build_cohort_data(channel_data: list[ChannelMonth]) -> list[dict]:
    new_by_month = {}
    for r in channel_data:
        new_by_month[r.month] = new_by_month.get(r.month, 0) + r.new_subs

    prices = CONFIG["subscription"]["pricing"]
    records = []

    for cohort_month in MONTHS:
        initial = int(new_by_month.get(cohort_month, 0) * 0.12)
        for obs_month in MONTHS:
            age = (int(obs_month[:4]) - int(cohort_month[:4])) * 12 + int(obs_month[5:7]) - int(cohort_month[5:7])
            if age < 0:
                continue

            for plan_type in ["annual", "monthly"]:
                share = CONFIG["subscription"]["plan_mix"]["annual"] if plan_type == "annual" else (1 - CONFIG["subscription"]["plan_mix"]["annual"])
                starting = int(initial * share)
                if starting == 0:
                    continue

                curve = CONFIG["retention"]["annual_retention_curve"] if plan_type == "annual" else CONFIG["retention"]["monthly_retention_curve"]
                idx = min(age, len(curve) - 1)
                active = int(starting * curve[idx] * random.uniform(0.96, 1.03))
                active = min(active, starting)

                price = prices["annual_effective_monthly"] if plan_type == "annual" else prices["monthly_price"]

                records.append({
                    "cohort_month": cohort_month,
                    "observation_month": obs_month,
                    "months_since_acquisition": age,
                    "starting_members": starting,
                    "active_members": active,
                    "retention_rate": round(active / starting, 4) if starting > 0 else 0,
                    "revenue": round(active * price, 2),
                    "plan_type": plan_type
                })

    return records


def build_forecast_versions(monthly: list[dict]) -> list[dict]:
    versions = []
    months_2025 = [m for m in monthly if m["month"].startswith("2025")]

    for m in months_2025:
        budget_bias = random.uniform(1.03, 1.10)
        q = (int(m["month"][5:7]) - 1) // 3
        rf_bias = random.uniform(0.98, 1.04) if q >= 1 else budget_bias * random.uniform(0.97, 1.0)

        for version, bias in [("budget", budget_bias), ("rolling_forecast", rf_bias), ("actual", 1.0)]:
            versions.append({
                "month": m["month"],
                "version": version,
                "forecast_revenue": round(m["gross_revenue"] * bias, 2) if version != "actual" else m["gross_revenue"],
                "forecast_new_subs": int(m["new_subscribers"] * bias) if version != "actual" else m["new_subscribers"],
                "forecast_ending_active": int(m["ending_active"] * bias) if version != "actual" else m["ending_active"],
                "forecast_churned": int(m["churned"] * random.uniform(0.88, 1.02)) if version != "actual" else m["churned"]
            })

    return versions


def build_variance_bridge(forecasts: list[dict], monthly: list[dict]) -> list[dict]:
    actuals = {m["month"]: m for m in monthly if m["month"].startswith("2025")}
    budgets = {f["month"]: f for f in forecasts if f["version"] == "budget"}
    bridges = []

    for month, budget in sorted(budgets.items()):
        if month not in actuals:
            continue
        actual = actuals[month]
        plan_rev = budget["forecast_revenue"]
        actual_rev = actual["gross_revenue"]
        total_var = actual_rev - plan_rev

        vol = round(total_var * random.uniform(0.25, 0.40), 2)
        conv = round(total_var * random.uniform(0.15, 0.25), 2)
        ret = round(total_var * random.uniform(0.15, 0.30), 2)
        price_mix = round(total_var * random.uniform(0.05, 0.15), 2)
        promo = round(total_var - vol - conv - ret - price_mix, 2)

        bridges.append({
            "month": month,
            "plan_revenue": plan_rev,
            "volume_impact": vol,
            "conversion_impact": conv,
            "retention_impact": ret,
            "price_mix_impact": price_mix,
            "promo_impact": promo,
            "actual_revenue": actual_rev,
            "total_variance": round(total_var, 2),
            "variance_pct": round(total_var / plan_rev * 100, 2) if plan_rev > 0 else 0
        })

    return bridges


def build_scenarios() -> dict:
    sc = CONFIG["scenarios"]["paid_social_increase"]
    ps = CONFIG["acquisition"]["paid_channels"]["paid_social"]

    base_spend = ps["monthly_spend"]
    new_spend = base_spend * (1 + sc["spend_increase_pct"])
    inc_spend = new_spend - base_spend

    base_clicks = base_spend / ps["cpc"]
    new_clicks = new_spend / ps["cpc"]
    inc_traffic = int(new_clicks - base_clicks)

    degraded_rate = ps["conversion_rate"] * (1 - sc["expected_cac_degradation"])
    new_conv = new_clicks * degraded_rate
    base_conv = base_clicks * ps["conversion_rate"]
    inc_conv = int(new_conv - base_conv)
    new_cac = round(new_spend / new_conv, 2) if new_conv > 0 else 0

    prices = CONFIG["subscription"]["pricing"]
    blended_arpu = (
        CONFIG["subscription"]["plan_mix"]["annual"] * prices["annual_effective_monthly"] +
        CONFIG["subscription"]["plan_mix"]["monthly"] * prices["monthly_price"]
    )

    cm = 0.65
    monthly_contribution = round(inc_conv * blended_arpu * cm, 2)
    payback = round(inc_spend / monthly_contribution, 1) if monthly_contribution > 0 else 0

    sensitivity = []
    for ret_adj in sc["retention_sensitivity_range"]:
        adj_churn = CONFIG["retention"]["monthly_churn_rate"] + ret_adj
        ltv_months = round(1 / adj_churn, 1) if adj_churn > 0 else 0
        ltv = round(ltv_months * blended_arpu * cm, 2)
        sensitivity.append({
            "retention_adjustment": ret_adj,
            "adjusted_monthly_churn": round(adj_churn, 4),
            "avg_lifetime_months": ltv_months,
            "estimated_ltv": ltv,
            "ltv_to_cac": round(ltv / new_cac, 2) if new_cac > 0 else 0
        })

    ret_sc = CONFIG["scenarios"]["retention_initiative"]
    base_churn = CONFIG["retention"]["monthly_churn_rate"]
    improved_churn = base_churn - ret_sc["churn_reduction_points"]
    base_ltv_mo = round(1 / base_churn, 1)
    improved_ltv_mo = round(1 / improved_churn, 1) if improved_churn > 0 else 0
    ltv_gain = round((improved_ltv_mo - base_ltv_mo) * blended_arpu * cm, 2)
    active_base = 42000

    return {
        "paid_social_scenario": {
            "base_monthly_spend": base_spend,
            "new_monthly_spend": round(new_spend, 2),
            "incremental_monthly_spend": round(inc_spend, 2),
            "incremental_monthly_traffic": inc_traffic,
            "incremental_monthly_conversions": inc_conv,
            "base_cac": ps["cac"],
            "projected_cac": new_cac,
            "blended_arpu": round(blended_arpu, 2),
            "monthly_contribution": monthly_contribution,
            "payback_months": payback,
            "quarterly_incremental_revenue": round(inc_conv * blended_arpu * 3, 2),
            "sensitivity": sensitivity
        },
        "retention_scenario": {
            "current_monthly_churn": base_churn,
            "target_monthly_churn": round(improved_churn, 4),
            "implementation_cost_monthly": ret_sc["implementation_cost_monthly"],
            "ramp_months": ret_sc["ramp_months"],
            "base_avg_lifetime_months": base_ltv_mo,
            "improved_avg_lifetime_months": improved_ltv_mo,
            "ltv_gain_per_member": ltv_gain,
            "current_active_base_estimate": active_base,
            "annual_value_at_scale": round(ltv_gain * active_base / improved_ltv_mo, 2)
        }
    }


DRIVER_OWNERSHIP = [
    {"driver": "Traffic / Leads", "owner": "Marketing", "metric": "Monthly Unique Visitors", "cadence": "Weekly"},
    {"driver": "Conversion Rate", "owner": "Growth", "metric": "Visitor-to-Subscriber %", "cadence": "Weekly"},
    {"driver": "CAC", "owner": "Marketing / Finance", "metric": "Cost per Acquisition by Channel", "cadence": "Monthly"},
    {"driver": "Plan Mix", "owner": "Product / Pricing", "metric": "Annual vs Monthly Split", "cadence": "Monthly"},
    {"driver": "Monthly Churn", "owner": "Product / Member Experience", "metric": "Monthly Churn Rate", "cadence": "Monthly"},
    {"driver": "Annual Renewal", "owner": "Product / Member Experience", "metric": "Annual Renewal Rate", "cadence": "Quarterly"},
    {"driver": "Reactivation", "owner": "Growth / Lifecycle", "metric": "Reactivation Rate", "cadence": "Monthly"},
    {"driver": "Promo Impact", "owner": "Marketing / Finance", "metric": "Discount Rate & Attach Rate", "cadence": "Campaign"},
    {"driver": "Forecast Governance", "owner": "Finance / Analytics", "metric": "MAPE, Bias, Variance %", "cadence": "Monthly"}
]


def export_json(data, filename):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_DIR / filename, "w") as f:
        json.dump(data, f, indent=2, default=str)


def main():
    print("Generating synthetic subscription data...")

    channel_data = generate_channel_data()
    monthly = build_member_model(channel_data)
    cohorts = build_cohort_data(channel_data)
    forecasts = build_forecast_versions(monthly)
    bridge = build_variance_bridge(forecasts, monthly)
    scenarios = build_scenarios()

    channel_export = [
        {"month": r.month, "channel": r.channel, "traffic": r.traffic,
         "conversions": r.conversions, "new_subscribers": r.new_subs,
         "spend": r.spend, "cac": r.cac, "gross_revenue": round(r.gross_revenue * 0.12, 2)}
        for r in channel_data
    ]

    export_json(monthly, "monthly_summary.json")
    export_json(channel_export, "channel_performance.json")
    export_json(forecasts, "forecast_versions.json")
    export_json(bridge, "variance_bridge.json")
    export_json(scenarios, "scenarios.json")
    export_json(DRIVER_OWNERSHIP, "driver_ownership.json")
    export_json(CONFIG, "assumptions.json")
    export_json(cohorts, "cohort_retention.json")

    print(f"Monthly: {len(monthly)} records")
    print(f"Channel: {len(channel_export)} records")
    print(f"Forecasts: {len(forecasts)} records")
    print(f"Variance bridge: {len(bridge)} records")
    print(f"Cohorts: {len(cohorts)} records")

    for m in monthly:
        print(f"  {m['month']} | Active: {m['ending_active']:>7,} | New: {m['new_subscribers']:>5,} | Churned: {m['churned']:>5,} | Rev: ${m['gross_revenue']:>10,.0f}")


if __name__ == "__main__":
    main()
