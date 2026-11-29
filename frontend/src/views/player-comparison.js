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

export async function renderPlayerComparisonView(container) {
  const section = node("section", "view view-player-comparison");
  section.append(node("p", "eyebrow", "Player analytics"));
  section.append(node("h1", "view-title", "Player comparison"));
  section.append(node(
    "p",
    "data-note",
    "Totals are overall; percentiles compare players with that statistic. Missing is not zero.",
  ));
  const selectorGrid = node("div", "player-comparison-grid");
  const playerAHost = node("div");
  const playerBHost = node("div");
  selectorGrid.append(playerAHost, playerBHost);
  const status = node("p", "view-status");
  status.setAttribute("role", "status");
  const comparisonPanel = node("section", "panel");
  comparisonPanel.append(node("h2", "", "Player comparison"));
  const radarCanvas = document.createElement("canvas");
  const radarWrap = node("div", "chart-wrap radar-chart-wrap");
  const radarDataHost = node("div", "visually-hidden");
  radarWrap.append(radarCanvas, radarDataHost);
  const percentileCanvas = document.createElement("canvas");
  const percentileWrap = node("div", "chart-wrap player-percentile-chart-wrap");
  const percentileDataHost = node("div", "visually-hidden");
  percentileWrap.append(percentileCanvas, percentileDataHost);
  const rawChartsHost = node("div", "player-stat-chart-grid");
  rawChartsHost.setAttribute("role", "group");
  rawChartsHost.setAttribute("aria-label", "Original statistics by metric");
  comparisonPanel.append(radarWrap, percentileWrap, rawChartsHost);
  section.append(selectorGrid, status, comparisonPanel);
  container.replaceChildren(section);

  const filters = await getPlayerFilters();
  let playerA = null;
  let playerB = null;
  let comparisonRequest = 0;
  let rawChartEntries = [];
  async function updateComparison() {
    const request = ++comparisonRequest;
    destroyChart(radarCanvas);
    destroyChart(percentileCanvas);
    rawChartEntries.forEach(({ canvas }) => destroyChart(canvas));
    rawChartEntries = [];
    rawChartsHost.replaceChildren();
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
      renderChart(radarCanvas, radarDataHost, model.chart, {
        type: "radar",
        title: "Percentile profile (0–100)",
        includeDataTable: false,
        accessibleDescription: model.radarDescription,
      });
      renderChart(percentileCanvas, percentileDataHost, model.percentileChart, {
        type: "bar",
        indexAxis: "y",
        title: "Percentile comparison (0–100)",
        xAxisMin: 0,
        xAxisMax: 100,
        xAxisStepSize: 25,
        xAxisTitle: "Percentile",
        showSegmentValues: true,
        includeDataTable: false,
        accessibleDescription: model.percentileDescription,
      });
      const rawChartsToRender = model.rawCharts.map((rawChart) => {
        const canvas = document.createElement("canvas");
        const rawChartWrap = node("div", "chart-wrap player-stat-chart-wrap");
        const chartDataHost = node("div", "visually-hidden");
        rawChartWrap.append(canvas, chartDataHost);
        rawChartsHost.append(rawChartWrap);
        rawChartEntries.push({ canvas });
        return { rawChart, canvas, chartDataHost };
      });
      for (const { rawChart, canvas, chartDataHost } of rawChartsToRender) {
        renderChart(canvas, chartDataHost, rawChart.chart, {
          type: "bar",
          title: rawChart.label,
          showSegmentValues: true,
          includeDataTable: false,
          accessibleDescription: rawChart.accessibleDescription,
        });
      }
      status.textContent = `A: ${data.playerA.playerName} · B: ${data.playerB.playerName}`;
      rawChartsHost.setAttribute(
        "aria-label",
        `Original statistics for ${data.playerA.playerName} and ${data.playerB.playerName}`,
      );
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
    destroyChart(radarCanvas);
    destroyChart(percentileCanvas);
    rawChartEntries.forEach(({ canvas }) => destroyChart(canvas));
  };
}
