# Electric Vehicle Market Performance & Insights

An interactive Tableau project that analyses the electric vehicle (EV) market using about 200,000 vehicle records. It was built as part of the Smart Bridge Experiential Learning Program (Data Analytics with Tableau) on SkillWallet.

**Author:** Pragati Shrivastava

## Project Links

| Item | Link |
|---|---|
| Tableau Public Story | https://public.tableau.com/app/profile/pragati.shrivastava3639/viz/EV_Project_17934715866840/EVStory |
| Tableau Public Dashboard | https://public.tableau.com/app/profile/pragati.shrivastava3639/viz/EV_Project_17934715866840/EVDashboard |
| Demo Video | https://drive.google.com/file/d/1mMm5Lsuz_qwI8H0bD_J4rqshqnSbS6mw/view?usp=sharing |
| Embedded page | `index.html` (in this repository) |

## Problem Statement

The EV industry is growing fast, and manufacturers, investors and policymakers need to understand which brands, battery technologies and vehicle types perform best. This project turns raw EV data into charts, a dashboard and a story that answer questions such as:

- Which brands sell the most EVs?
- Which battery types are most common?
- Which vehicle categories offer the longest driving range?
- Do more expensive EVs travel farther?
- How do sales, ratings and charging times vary across brands and regions?

## Dataset

- **Source:** Kaggle, "Electric Vehicle Market Classification Dataset" (https://www.kaggle.com/datasets/tharishreddy2/electric-vehicle-market-classification-dataset)
- **File used:** `ev_market_train.csv`
- **Size:** 200,000 rows and 37 columns (199,999 rows after removing 1 duplicate)
- **Period covered:** model years 2018 to 2026
- **Coverage:** 7 market regions, 10 manufacturing countries, 15 vehicle categories, 5 battery types
- **Note:** The dataset appears to be synthetic (generated with statistical distributions), so results show how the analysis works rather than real market figures.

## Tools Used

- Tableau Public (visualisation, dashboard, story)
- Microsoft Excel (data inspection, duplicate removal, cross-checking totals)
- HTML (embedding the dashboard)
- GitHub (project hosting)

## Steps Followed

1. **Data collection:** downloaded the dataset from Kaggle and connected it to Tableau.
2. **Data preparation:**
   - Removed 1 duplicate row (vehicle `EV229214`).
   - Left missing values as nulls in 5 columns (`battery_cycle_life`, `resale_value_pct_3yr`, `infotainment_screen_inch`, `annual_sales_units`, `customer_rating`), because Tableau ignores nulls when calculating averages.
   - Created 3 calculated fields: **Price Category** (Budget / Mid-Range / Premium), **Range per kWh**, and **Brand Group** (groups 200 manufacturer names into 20 brands).
3. **Data visualisation:** built 10 charts (listed below).
4. **Dashboard:** combined 4 charts with 4 KPI cards and 4 filters (Market Region, Battery Type, Category, Model Year) that update all charts together.
5. **Story:** created a 6-point story walking through the key findings.
6. **Performance testing:** tested KPIs, filters, reset behaviour, load time and an Excel cross-check; all tests matched the expected results.
7. **Web integration:** published to Tableau Public and embedded the dashboard in `index.html`.

## Charts Built

1. Total EV Sales by Brand
2. Battery Type Distribution
3. Average Driving Range by Vehicle Category
4. Price vs Driving Range (scatter plot)
5. EV Sales by Market Region
6. Average Customer Rating by Brand
7. EV Sales by Manufacturing Country (map)
8. EV Sales Trend by Model Year
9. EV Distribution by Price Category
10. Average DC Fast Charging Time by Battery Type

## Key Insights

- **Total scale:** 199,999 vehicles and about 1.55 billion units sold in the dataset, with an average range of 325 km and an average customer rating of 4.09.
- **Brands:** Ampere leads with about 80.2M units, but all 20 brands are within about 7% of each other.
- **Battery types:** NMC (67,672 vehicles) and LFP (64,036) dominate. Solid-State is the rarest (14,103).
- **Driving range:** luxury sedans (about 551 km) and luxury SUVs (about 525 km) travel the farthest. Two-wheeler scooters average only about 105 km.
- **Price vs range:** higher-priced passenger cars generally have longer range. Buses and trucks are expensive but have a moderate range because they are built for heavy loads.
- **Regions:** sales are spread evenly across regions, from about 217.5M (Europe) to about 224.0M (South Asia).
- **Customer ratings:** ratings are almost identical across brands (about 4.07 to 4.10 out of 5).
- **Price categories:** Mid-Range vehicles make up about 45% of the data, Premium about 28% and Budget about 26%.
- **Charging time:** average DC fast charging time is nearly the same for all battery types (about 21 minutes).

## Performance Testing Summary

| Test | Expected | Result |
|---|---|---|
| Total vehicles KPI | 199,999 | Pass |
| Total units sold KPI | 1.55B | Pass |
| Market Region filter (Europe) | About 217.5M units | Pass |
| Model Year filter (2024) | 22,469 vehicles | Pass |
| Battery Type filter (LFP) | 64,036 vehicles | Pass |
| Combined filters | Charts update with no errors | Pass |
| Filter reset | Original KPIs return | Pass |
| Excel cross-check | Total sales match 1.55B | Pass |

## Repository Contents

- `README.md`: this file
- `index.html`: page with the embedded Tableau dashboard
- `data/`: cleaned dataset
- `screenshots/`: screenshots of each chart, the dashboard and the story
- `EV_Project.twbx`: Tableau packaged workbook (if included)

## How to View

Open `index.html` in a browser, or use the Tableau Public links above. The dashboard is interactive: use the filters on the right to explore the data.
