import { getPlayerComparison, getPlayerFilters } from "../api/players.js";
import { createPlayerSelector } from "../components/playerSelector.js";
import { destroyChart, renderChart } from "../components/chartFactory.js";
import { createPlayerComparisonModel } from "../utils/playerComparison.js";

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function highlightGreater(row, greater) {
  if (!greater) return;
  const cell = row.querySelectorAll("td")[greater === "playerA" ? 0 : 1];
  cell.classList.add("player-value-greater");
  cell.setAttribute("aria-label", `${cell.textContent}, greater value`);
  const marker = node("span", "greater-value-marker");
  marker.setAttribute("aria-hidden", "true");
  cell.append(marker);
}

function rawValuesTable(model, playerAName, playerBName) {
  const table = document.createElement("table");
  const caption = node(
    "caption",
    "",
    "Original player statistics and their percentile values among players with that statistic.",
  );
  table.append(caption);
  const head = document.createElement("thead");
  const header = document.createElement("tr");
  for (const label of ["Statistic", playerAName, playerBName]) {
    const cell = node("th", "", label);
    cell.scope = "col";
    header.append(cell);
  }
  head.append(header);
  table.append(head);
  const body = document.createElement("tbody");
  for (const rowData of model.rawRows) {
    const row = document.createElement("tr");
    const label = node("th", "", rowData.label);
    label.scope = "row";
    row.append(label, node("td", "", rowData.playerA), node("td", "", rowData.playerB));
    highlightGreater(row, rowData.greater);
    body.append(row);
  }
  table.append(body);
  return table;
}

export async function renderPlayerComparisonView(container) {
  const section = node("section", "view view-player-comparison");
  section.append(node("p", "eyebrow", "Player analytics"));
  section.append(node("h1", "view-title", "Player comparison"));
  section.append(node(
    "p",
    "view-intro",
    "Compare two players using archive-backed summary statistics. Radar values are per-stat percentiles; the original values remain available below.",
  ));
  section.append(node(
    "p",
    "data-note",
    "Player statistics are consolidated totals, not match-level records. Missing statistics are unavailable and are not plotted as zero.",
  ));
  const selectorGrid = node("div", "player-comparison-grid");
  const playerAHost = node("div");
  const playerBHost = node("div");
  selectorGrid.append(playerAHost, playerBHost);
  const status = node("p", "view-status");
  status.setAttribute("role", "status");
  const comparisonPanel = node("section", "panel");
  comparisonPanel.append(node("h2", "", "Available player statistics"));
  const canvas = document.createElement("canvas");
  const chartTable = node("div", "chart-table");
  chartTable.id = "player-comparison-percentiles";
  const chartWrap = node("div", "chart-wrap radar-chart-wrap");
  chartWrap.append(canvas);
  const rawTableHost = node("div", "table-scroll");
  rawTableHost.id = "player-comparison-raw-values";
  comparisonPanel.append(chartWrap, chartTable, rawTableHost);
  section.append(selectorGrid, status, comparisonPanel);
  container.replaceChildren(section);

  const filters = await getPlayerFilters();
  let playerA = null;
  let playerB = null;
  let comparisonRequest = 0;
  async function updateComparison() {
    const request = ++comparisonRequest;
    destroyChart(canvas);
    chartTable.replaceChildren();
    rawTableHost.replaceChildren();
    status.classList.remove("status-error");
    if (!playerA || !playerB) {
      status.textContent = "Select one player in each selector to compare their statistics.";
      return;
    }
    if (playerA.playerId === playerB.playerId) {
      status.textContent = "Choose two different players to compare.";
      status.classList.add("status-error");
      return;
    }

    status.textContent = "Loading player comparison…";
    try {
      const response = await getPlayerComparison(playerA.playerId, playerB.playerId);
      if (request !== comparisonRequest) return;
      const data = response.data;
      const model = createPlayerComparisonModel(data);
      renderChart(canvas, chartTable, model.chart, {
        type: "radar",
        title: "Player comparison by percentile (0–100)",
      });
      chartTable.querySelectorAll("tbody tr").forEach((row, index) => {
        highlightGreater(row, model.percentileWinners[index]);
      });
      rawTableHost.replaceChildren(rawValuesTable(
        model,
        data.playerA.playerName,
        data.playerB.playerName,
      ));
      status.textContent = `${data.playerA.playerName} and ${data.playerB.playerName}: raw totals are shown alongside each percentile.`;
    } catch (error) {
      if (request !== comparisonRequest) return;
      status.textContent = error.message;
      status.classList.add("status-error");
    }
  }

  const playerASelector = createPlayerSelector(playerAHost, {
    id: "player-a",
    label: "Player A",
    countries: filters.data.countryCodes,
    positions: filters.data.positions,
    onSelect: (player) => {
      playerA = player;
      updateComparison();
    },
  });
  const playerBSelector = createPlayerSelector(playerBHost, {
    id: "player-b",
    label: "Player B",
    countries: filters.data.countryCodes,
    positions: filters.data.positions,
    onSelect: (player) => {
      playerB = player;
      updateComparison();
    },
  });
  await Promise.all([playerASelector.ready, playerBSelector.ready]);
  status.textContent = "Select one player in each selector to compare their statistics.";
  return () => {
    playerASelector.cleanup();
    playerBSelector.cleanup();
    comparisonRequest += 1;
    destroyChart(canvas);
  };
}
