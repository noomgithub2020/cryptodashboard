"use strict";

const API_URL =
  "https://api.coingecko.com/api/v3/coins/markets" +
  "?vs_currency=usd&order=market_cap_desc&per_page=10&page=1" +
  "&price_change_percentage=24h";

const els = {
  button: document.getElementById("update-btn"),
  lastUpdated: document.getElementById("last-updated"),
  errorBanner: document.getElementById("error-banner"),
  tbody: document.getElementById("coin-tbody"),
  kpiTotalMcap: document.getElementById("kpi-total-mcap"),
  kpiBtcPrice: document.getElementById("kpi-btc-price"),
  kpiBtcDelta: document.getElementById("kpi-btc-delta"),
  kpiMover: document.getElementById("kpi-mover"),
  kpiMoverDelta: document.getElementById("kpi-mover-delta"),
};

let hasData = false;

// --- Formatting -------------------------------------------------------------

function formatPrice(value) {
  // Large caps need 2 decimals; sub-dollar coins (DOGE, ADA) need more precision.
  const decimals = value >= 1 ? 2 : 4;
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function formatCompactUsd(value) {
  return "$" + value.toLocaleString("en-US", {
    notation: "compact",
    compactDisplay: "short",
    maximumFractionDigits: 2,
  });
}

function formatPercent(value) {
  const arrow = value >= 0 ? "▲" : "▼";
  return `${arrow} ${Math.abs(value).toFixed(2)}%`;
}

function deltaClass(value) {
  return value >= 0 ? "delta up" : "delta down";
}

// --- Rendering ---------------------------------------------------------------

function renderTable(coins) {
  const maxMcap = coins[0].market_cap;
  els.tbody.replaceChildren(
    ...coins.map((coin) => {
      const row = document.createElement("tr");

      const rank = document.createElement("td");
      rank.className = "col-rank";
      rank.textContent = coin.market_cap_rank;

      const name = document.createElement("td");
      const cell = document.createElement("div");
      cell.className = "coin-cell";
      const logo = document.createElement("img");
      logo.className = "coin-logo";
      logo.src = coin.image;
      logo.alt = "";
      logo.loading = "lazy";
      const label = document.createElement("span");
      const nameSpan = document.createElement("span");
      nameSpan.className = "coin-name";
      nameSpan.textContent = coin.name;
      const symbol = document.createElement("span");
      symbol.className = "coin-symbol";
      symbol.textContent = coin.symbol;
      label.append(nameSpan, symbol);
      cell.append(logo, label);
      name.appendChild(cell);

      const price = document.createElement("td");
      price.className = "col-num";
      price.textContent = formatPrice(coin.current_price);

      const change = document.createElement("td");
      change.className = "col-num";
      const pct = coin.price_change_percentage_24h ?? 0;
      const delta = document.createElement("span");
      delta.className = deltaClass(pct);
      delta.textContent = formatPercent(pct);
      change.appendChild(delta);

      const mcap = document.createElement("td");
      mcap.className = "col-num";
      mcap.textContent = formatCompactUsd(coin.market_cap);

      const barCell = document.createElement("td");
      barCell.className = "col-bar";
      const track = document.createElement("div");
      track.className = "mcap-bar-track";
      const fill = document.createElement("div");
      fill.className = "mcap-bar-fill";
      fill.style.width = `${(coin.market_cap / maxMcap) * 100}%`;
      track.appendChild(fill);
      track.title = `${coin.name}: ${formatCompactUsd(coin.market_cap)} market cap`;
      barCell.appendChild(track);

      row.append(rank, name, price, change, mcap, barCell);
      return row;
    })
  );
}

function renderKpis(coins) {
  const total = coins.reduce((sum, c) => sum + c.market_cap, 0);
  els.kpiTotalMcap.textContent = formatCompactUsd(total);

  const btc = coins.find((c) => c.id === "bitcoin");
  if (btc) {
    els.kpiBtcPrice.textContent = formatPrice(btc.current_price);
    const pct = btc.price_change_percentage_24h ?? 0;
    els.kpiBtcDelta.className = "stat-delta " + deltaClass(pct);
    els.kpiBtcDelta.textContent = `${formatPercent(pct)} 24h`;
  }

  const mover = coins.reduce((best, c) =>
    Math.abs(c.price_change_percentage_24h ?? 0) >
    Math.abs(best.price_change_percentage_24h ?? 0)
      ? c
      : best
  );
  const moverPct = mover.price_change_percentage_24h ?? 0;
  els.kpiMover.textContent = mover.name;
  els.kpiMoverDelta.className = "stat-delta " + deltaClass(moverPct);
  els.kpiMoverDelta.textContent = `${formatPercent(moverPct)} 24h`;
}

function showError(message) {
  els.errorBanner.textContent = message;
  els.errorBanner.hidden = false;
}

function clearError() {
  els.errorBanner.hidden = true;
}

// --- Data loading ------------------------------------------------------------

async function loadData() {
  els.button.disabled = true;
  els.button.classList.add("is-loading");

  try {
    const response = await fetch(API_URL, {
      headers: { accept: "application/json" },
    });
    if (!response.ok) {
      throw new Error(
        response.status === 429
          ? "Rate limited by CoinGecko — wait a moment and press Update again."
          : `CoinGecko returned an error (HTTP ${response.status}).`
      );
    }
    const coins = await response.json();
    if (!Array.isArray(coins) || coins.length === 0) {
      throw new Error("CoinGecko returned no data.");
    }

    renderTable(coins);
    renderKpis(coins);
    els.lastUpdated.textContent =
      "Updated " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    hasData = true;
    clearError();
  } catch (err) {
    const reason = err instanceof TypeError
      ? "Could not reach CoinGecko — check your internet connection."
      : err.message;
    // Keep the last good table on refresh failures; only show the placeholder
    // when we have nothing to display at all.
    showError(reason + (hasData ? " Showing previously loaded data." : ""));
    if (!hasData) {
      const row = document.createElement("tr");
      row.className = "placeholder-row";
      const cell = document.createElement("td");
      cell.colSpan = 6;
      cell.textContent = "No data yet — press Update to retry.";
      row.appendChild(cell);
      els.tbody.replaceChildren(row);
    }
  } finally {
    els.button.disabled = false;
    els.button.classList.remove("is-loading");
  }
}

els.button.addEventListener("click", loadData);
loadData();
