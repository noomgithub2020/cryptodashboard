# Crypto Dashboard

A dependency-free dashboard showing the **top 10 cryptocurrencies by market
cap** — live price, 24h change, and market cap — with a manual **Update**
button.

## Features

- Top 10 coins ranked by market cap, with logo, USD price, 24h change, and
  market cap (plus an inline bar comparing each cap to the leader's)
- KPI tiles: combined top-10 market cap, Bitcoin price, biggest 24h mover
- **Update** button re-fetches on demand and shows the last-updated time;
  it disables itself while a request is in flight
- Graceful error handling — on a failed refresh the last good data stays
  on screen
- Automatic light/dark theme following the system preference

## Data source

[CoinGecko public API](https://www.coingecko.com/en/api) — one keyless
request per update:

```
GET /api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1
```

The free tier is rate-limited (roughly 5–15 calls/min); the dashboard
surfaces a friendly message if you hit the limit.

## Running

No build step. Either open `index.html` directly in a browser, or serve the
folder statically:

```
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Project structure

```
index.html      — page layout
css/styles.css  — styling (design tokens, light/dark themes)
js/app.js       — fetch + render logic
```
