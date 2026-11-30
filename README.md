# RoadSense — Road Maintenance Decision Support Dashboard

A professional, fully-interactive web-based Decision Support System (DSS) for road maintenance prioritization using the **TOPSIS** (Technique for Order Preference by Similarity to Ideal Solution) multi-criteria decision analysis method.

---

## Features

| Feature | Description |
|---|---|
| **Dashboard** | KPI cards, 7 interactive charts — priority distribution, district damage, traffic, costs, scatter, top-10 rankings |
| **Data Manager** | View, add, edit, delete road records; search, filter; CSV import/export; downloadable template |
| **TOPSIS Rankings** | Adjustable criterion weights, full ranking table with expandable calculation details |
| **Budget Simulation** | Custom budget input, preset scenarios, greedy allocation, selected/deferred project tables |
| **Decision Insights** | Auto-generated dynamic alerts and recommendations from TOPSIS results and statistics |
| **Methodology** | Full TOPSIS explanation, criteria, priority thresholds, assumptions, and technology stack |

---

## Technology Stack

- **React 19** — UI framework
- **TypeScript** — Application logic and TOPSIS engine
- **Vite 8** — Build tool and dev server
- **Tailwind CSS v3** — Styling and responsive design
- **Recharts 3** — Interactive data visualizations
- **PapaParse 5** — CSV parsing and export
- **React Router v7** — Client-side routing
- **React Context API + localStorage** — State management and persistence
- **Lucide React** — Icons
- **Vitest** — Unit testing

---

## Getting Started

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9

### Installation

```bash
# Clone or navigate to the project folder
cd roadsense

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`.

### Build for Production

```bash
npm run build
npm run preview
```

### Run Tests

```bash
npm test          # run once
npm run test:watch  # watch mode
```

---

## Usage Guide

### 1. Data Input

- **Load Sample Data** — Click "Load Sample" on the Data Manager or Dashboard header to load 20 synthetic road records.
- **Manual Entry** — Click "Add Road" and fill in the form.
- **CSV Import** — Download the template via "CSV Template", fill it in, and upload via "Import CSV".
- **CSV Export** — Export all current records with "Export CSV".

#### CSV Format

| Column | Type | Range | Description |
|---|---|---|---|
| `id` | string | — | Unique road identifier (e.g., RS-001) |
| `name` | string | — | Road name |
| `district` | string | — | Administrative district |
| `lengthKm` | number | > 0 | Road length in kilometers |
| `damageSeverity` | number | 1–100 | Physical damage extent |
| `dailyTrafficVolume` | number | ≥ 0 | Average vehicles per day |
| `accidentRiskScore` | number | 1–100 | Safety risk rating |
| `publicAccessibility` | number | 1–100 | Public service access importance |
| `maintenanceCost` | number | > 0 | Estimated repair cost in IDR |

### 2. TOPSIS Rankings

Navigate to **Rankings** to:
- Adjust criterion weights using sliders (must total 100%)
- Click **Apply** to recalculate rankings
- Click any row to expand TOPSIS calculation details (normalized values, distances, preference score)

### 3. Budget Simulation

Navigate to **Budget Sim** to:
- Enter a custom budget or select a preset scenario
- View which road projects can be funded (selected) vs. deferred
- See the funding gap and budget utilization percentage

### 4. Decision Insights

Navigate to **Insights** to view:
- Dynamically generated critical alerts and warnings
- District-level maintenance summary
- Top 5 priority roads with recommended actions

---

## TOPSIS Methodology

TOPSIS ranks alternatives by measuring their similarity to the ideal best solution and their distance from the ideal worst solution.

### Decision Criteria (Default Weights)

| Criterion | Default Weight | Type |
|---|---:|---|
| Road Damage Severity | 30% | Benefit |
| Daily Traffic Volume | 25% | Benefit |
| Accident Risk Score | 20% | Benefit |
| Public Accessibility | 15% | Benefit |
| Estimated Maintenance Cost | 10% | Cost |

### Calculation Steps

1. **Decision matrix** — Collect raw criterion values for all roads.
2. **Vector normalization** — `rᵢⱼ = xᵢⱼ / √(Σₖ xₖⱼ²)`
3. **Weighted normalization** — `vᵢⱼ = wⱼ × rᵢⱼ`
4. **Ideal solutions** — A⁺ (best) and A⁻ (worst) for each criterion type.
5. **Euclidean distances** — `D⁺` and `D⁻` for each road.
6. **Preference score** — `Cᵢ = D⁻ᵢ / (D⁺ᵢ + D⁻ᵢ)`, range [0, 1].
7. **Rank** — Sort descending by Cᵢ.

### Priority Classification (Illustrative)

| Level | Threshold |
|---|---|
| Critical | Score ≥ 0.75 |
| High | 0.50 ≤ Score < 0.75 |
| Medium | 0.25 ≤ Score < 0.50 |
| Low | Score < 0.25 |

### Budget Allocation

A **greedy ranking-based heuristic** selects projects in descending priority order until the budget is exhausted. This is not an optimal (integer programming) allocation — a different combination might maximize coverage.

---

## Project Structure

```
src/
├── components/
│   ├── layout/           # Sidebar, Header, Layout
│   └── ui/               # KpiCard, SectionCard, Badges, Modal, EmptyState
├── constants/            # Default weights, sample dataset, budget scenarios
├── context/              # AppContext — global state + localStorage persistence
├── lib/
│   ├── topsis.ts         # TOPSIS engine + budget allocator + statistics
│   └── utils.ts          # Formatting, CSV utilities, validation
├── pages/                # DashboardPage, DataManagerPage, RankingsPage,
│                         # BudgetSimPage, InsightsPage, MethodologyPage
├── tests/
│   └── topsis.test.ts    # 25 unit tests for TOPSIS engine
├── types/                # TypeScript interfaces and domain types
├── App.tsx               # Router + AppProvider
└── main.tsx              # Entry point
```

---

## System Limitations

1. **Sample data is synthetic.** The 20 road records are fictional and must be replaced with real survey data for meaningful analysis.
2. **Default weights are illustrative.** Adjust weights to reflect local policy priorities and infrastructure standards.
3. **Priority thresholds are assumptions.** Official classification requires qualified engineering judgment.
4. **Budget allocation is a heuristic.** Optimal fund allocation requires integer programming.
5. **Rankings are relative.** Adding or removing roads changes all preference scores and ranks.
6. **No network modeling.** The system does not account for road connectivity, detour impacts, or segment interdependencies.
7. **Professional validation required.** All outputs must be reviewed by qualified engineers and verified through field surveys before implementation.

---

## License

This project is provided for educational and demonstration purposes.

---

*Built with React, TypeScript, Vite, Tailwind CSS, Recharts, and PapaParse.*
