import { getStandingsHistory } from "../api/overview.js";
import { destroyChart, renderChart } from "./chartFactory.js";
import { createStandingsHistoryChartData } from "../utils/standings.js";

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

export function createStandingsHistoryChart(container) {
  const panel = element("section", undefined, "panel standings-chart-panel");
  const heading = element("h2", "Group history");
  const status = element("p", "", "view-status");
  status.setAttribute("role", "status");
  const canvas = document.createElement("canvas");
  const chartTable = element("div", undefined, "chart-table");
  chartTable.id = "standings-history-data";
  const chartWrap = element("div", undefined, "chart-wrap");
  chartWrap.append(canvas);
  panel.append(heading, status, chartWrap, chartTable);
  container.replaceChildren(panel);

  let requestVersion = 0;

  function clear(message = "Select a country to view its group's matchday positions.") {
    requestVersion += 1;
    destroyChart(canvas);
    chartTable.replaceChildren();
    heading.textContent = "Group history";
    status.classList.remove("status-error");
    status.textContent = message;
  }

  async function show(group) {
    const version = ++requestVersion;
    destroyChart(canvas);
    chartTable.replaceChildren();
    status.classList.remove("status-error");
    heading.textContent = `${group.groupName} — ${group.leagueName}: reconstructed positions`;
    status.textContent = `Loading ${group.groupName} (${group.leagueName})…`;

    try {
      const response = await getStandingsHistory({ group: group.groupName });
      if (version !== requestVersion) return;
      const history = response.data;
      if (!history.matchdays.length) {
        status.textContent = `No completed results are available for ${history.groupName} (${history.leagueName}) yet.`;
        return;
      }

      renderChart(canvas, chartTable, createStandingsHistoryChartData(history), {
        type: "line",
        title: `${history.groupName}: reconstructed positions by matchday`,
        includeDataTable: false,
        accessibleDescription: `Line chart showing all ${history.series.length} teams' reconstructed positions over ${history.matchdays.length} completed matchdays.`,
        xAxisTitle: "Completed matchday",
        yAxisTitle: "Group position (1 = first)",
        yAxisBeginAtZero: false,
        yAxisReverse: true,
        yAxisMin: 1,
        yAxisMax: Math.max(history.series.length, 1),
        yAxisStepSize: 1,
      });
      status.textContent = `Showing ${history.series.length} teams in ${history.groupName} (${history.leagueName}) across ${history.matchdays.length} completed matchdays.`;
    } catch (error) {
      if (version !== requestVersion) return;
      status.textContent = error.message;
      status.classList.add("status-error");
    }
  }

  return {
    clear,
    destroy() {
      requestVersion += 1;
      destroyChart(canvas);
    },
    show,
  };
}
