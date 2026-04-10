<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/nh-logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/nh-logo-light.svg">
    <img alt="NH" src="assets/nh-logo-dark.svg" width="80">
  </picture>

  # Subscription Revenue Forecasting & Planning Framework

  **Driver-based financial planning for a DTC subscription business**

  [![Live Demo](https://img.shields.io/badge/Demo-Live-6366f1?style=for-the-badge)](https://forecast.nicholashidalgo.com)
  [![License](https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge)](LICENSE)

  ![SQL](https://img.shields.io/badge/SQL-PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)
  ![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat&logo=python&logoColor=white)
  ![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=black)
  ![Recharts](https://img.shields.io/badge/Recharts-2.12-22c55e?style=flat)
  ![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat&logo=vite&logoColor=white)
  ![Cloudflare](https://img.shields.io/badge/Cloudflare_Pages-F38020?style=flat&logo=cloudflare&logoColor=white)

</div>

---

### Overview

A driver-based forecasting and variance framework that connects operational metrics to financial outcomes for a subscription business. Built to demonstrate how topline revenue is explained by measurable operating drivers, not trend lines.

The framework includes three planning layers (budget, rolling forecast, actuals), a variance bridge that decomposes plan-to-actual misses by driver, interactive scenario modeling for investment decisions, and an executive memo that translates the analysis into recommendations.

---

### Driver Tree

Revenue is modeled bottom-up from operational inputs:

Traffic → Conversion Rate → New Subscribers → Plan Mix → Gross Revenue → Retention / Churn / Reactivation → Net Active Members → Recurring Revenue

Each driver has a defined owner (Marketing, Growth, Product, Finance) and review cadence.

---

### Planning Layers

| Layer | Purpose | Refresh |
|---|---|---|
| Budget | Annual plan locked at start of year | Annual |
| Rolling Forecast | Updated monthly with revised assumptions | Monthly |
| Actuals | What happened | Continuous |

The rolling forecast consistently outperformed the static budget in accuracy, which informs the recommendation to adopt rolling forecast as the primary planning instrument.

---

### Variance Bridge

Decomposes the gap between plan and actual revenue into five operating drivers:

Volume Impact → Conversion Impact → Retention Impact → Price/Mix Impact → Promo Impact

Each impact is attributed to a responsible team, enabling accountability at the driver level.

---

### Scenario Engine

Two interactive investment scenarios with adjustable parameters:

**Scenario A: Paid Social Spend Increase** — Models incremental traffic, conversions, CAC degradation, contribution margin, and payback period.

**Scenario B: Retention Improvement** — Models the long-term value of reducing monthly churn, including LTV gain per member, annual net value, and ROI.

Both scenarios include sensitivity analysis and a side-by-side comparison.

---

### Tech Stack

| Layer | Tools |
|---|---|
| Data Generation | Python 3.11 (synthetic cohort-based data) |
| Transformation | SQL (staging → intermediate → mart pattern) |
| Frontend | React 18, Recharts, Vite |
| Deployment | Cloudflare Pages |

---

### Project Structure

```
├── data/
│   ├── generate.py          # Synthetic data generator
│   └── assumptions.json     # All business assumptions
├── sql/
│   ├── staging/             # Raw data intake
│   ├── intermediate/        # Driver tree, retention curves, cohort LTV
│   └── marts/               # Forecast vs actuals, variance bridge, scenarios
├── app/
│   └── src/
│       ├── components/      # DriverTree, ForecastPacing, VarianceBridge, ScenarioEngine, ExecutiveMemo
│       └── data/            # Static JSON exports from the data layer
└── docs/
    └── executive_memo.md
```

---

### Run Locally

```bash
cd data && python generate.py
cd ../app && npm install && npm run dev
```

---

<div align="center">

  [![LinkedIn](https://img.shields.io/badge/LinkedIn-Nicholas_Hidalgo-0A66C2?style=for-the-badge&logo=linkedin)](https://linkedin.com/in/nicholashidalgo)&nbsp;&nbsp;[![Website](https://img.shields.io/badge/Website-nicholashidalgo.com-6366f1?style=for-the-badge)](https://nicholashidalgo.com)&nbsp;&nbsp;[![Email](https://img.shields.io/badge/Email-analytics@nicholashidalgo.com-22c55e?style=for-the-badge)](mailto:analytics@nicholashidalgo.com)

</div>
