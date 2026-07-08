# Mining & Power Economic Indicators Dashboard

A single-file static HTML dashboard showing **10 world economic indicators**
relevant to **mining and power-generating companies**, with a manual
**Update** button.

## The 10 indicators

**Macro demand**
1. GDP growth (annual %) — demand driver for metals and electricity
2. Inflation, consumer prices (annual %) — cost pressure on fuel, labor, equipment
3. Industry value added (% of GDP) — industrial customer base

**Power sector**
4. Electric power consumption (kWh per capita) — underlying electricity demand
5. Access to electricity (% of population) — grid-expansion runway
6. Electricity production from coal (% of total) — thermal coal demand
7. Renewable electricity output (% of total) — pace of the energy transition

**Mining & resources**
8. Total natural resource rents (% of GDP) — extraction profitability
9. Mineral rents (% of GDP) — metal-mining profitability
10. Ores & metals exports (% of merchandise exports) — mining's weight in trade

Each tile shows the most recent available value, the year it refers to, the
change versus the previous reading, and a sparkline of the recent trend.
Hover a tile to see why the indicator matters.

## Data source

[World Bank Open Data API](https://data.worldbank.org) — free, no API key,
CORS-enabled, world aggregate (`WLD`). One request per indicator per update.
Reporting lag varies by series; each tile displays its data year.

## Running

No build step, no dependencies — everything (HTML, CSS, JS) is in one file.
Open `index.html` in a browser, or serve it statically:

```
python3 -m http.server 8000
# then visit http://localhost:8000
```

The **Update** button re-fetches all 10 series on demand and shows the
last-updated time; tiles that fail to load show a retry message while the
rest keep their data.

The **Save** button exports the currently displayed data as a timestamped
CSV file (`mining-power-indicators_YYYY-MM-DD_HH-MM.csv`) — one row per
indicator per year, with group, code, unit, and retrieval time — so each
update can be saved as its own snapshot and opened in Excel or any
spreadsheet tool.
