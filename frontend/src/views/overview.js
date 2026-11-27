import { getOverview, getStandings } from "../api/overview.js";
import { createMatchFilters } from "../components/filters.js";
import { destroyChart, renderChart } from "../components/chartFactory.js";
import { createOverviewViewModel, normalizeOverviewFilters } from "../utils/overview.js";
import { renderTeamComparisonView } from "./team-comparison.js";

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderOverviewTable(container, data) {
  const model = createOverviewViewModel(data);
  const table = document.createElement("table");
  const caption = document.createElement("caption");
  caption.textContent = "Tournament overview metrics";
  table.append(caption);
  const body = document.createElement("tbody");
  for (const [label, value] of model.tableRows) {
    const row = document.createElement("tr");
    const heading = createElement("th", "", label);
    heading.scope = "row";
    row.append(heading, createElement("td", "", value));
    body.append(row);
  }
  table.append(body);
  container.replaceChildren(table);
}

export async function renderOverviewView(container, { signal } = {}) {
  const section = createElement("section", "view view-overview");
  section.append(createElement("p", "eyebrow", "Tournament dashboard"));
  section.append(createElement("h1", "view-title", "Tournament overview"));
  section.append(createElement(
    "p",
    "view-intro",
    "Explore tournament results, totals, and team home and away performance and travel.",
  ));
  const filterHost = createElement("div", "filter-panel");
  const status = createElement("p", "view-status");
  status.setAttribute("role", "status");
  const resultsPanel = createElement("section", "panel");
  resultsPanel.append(createElement("h2", "", "Completed match results"));
  const resultsSummary = createElement("p", "results-summary");
  const chartWrap = createElement("div", "chart-wrap");
  const canvas = document.createElement("canvas");
  const tableHost = createElement("div", "chart-table");
  tableHost.id = "overview-results-table";
  chartWrap.append(canvas);
  resultsPanel.append(resultsSummary, chartWrap, tableHost);
  const totalsPanel = createElement("section", "panel");
  totalsPanel.append(createElement("h2", "", "Tournament totals"));
  const totalsTable = createElement("div", "table-scroll");
  totalsPanel.append(totalsTable);
  const teamHost = createElement("div", "overview-team-host");
  section.append(createElement("h2", "filter-heading", "Tournament filters"), filterHost, status, resultsPanel, totalsPanel, teamHost);
  container.replaceChildren(section);

  let filters = {};
  let loadVersion = 0;
  let active = true;
  let cleanupTeam = null;
  function cleanup() {
    if (!active) return;
    active = false;
    loadVersion++;
    signal?.removeEventListener("abort", cleanup);
    destroyChart(canvas);
    cleanupTeam?.();
  }
  if (signal?.aborted) {
    cleanup();
    return cleanup;
  }
  signal?.addEventListener("abort", cleanup, { once: true });
  const standingsResponse = await getStandings();
  if (!active) return cleanup;
  const leagueOptions = [...new Set(standingsResponse.data.map((item) => item.leagueName))];
  const groupOptions = [...new Set(standingsResponse.data.map((item) => item.groupName))];

  async function load(nextFilters) {
    filters = normalizeOverviewFilters(nextFilters);
    const version = ++loadVersion;
    status.textContent = "Loading tournament data…";
    status.classList.remove("status-error");
    resultsSummary.textContent = "";
    totalsTable.replaceChildren();
    tableHost.replaceChildren();
    destroyChart(canvas);
    try {
      const response = await getOverview(filters);
      if (!active || version !== loadVersion) return;
      const data = response.data;
      const model = createOverviewViewModel(data);
      renderOverviewTable(totalsTable, data);
      resultsSummary.textContent = model.resultsSummary;
      if (data.completedMatches) {
        renderChart(canvas, tableHost, model.resultsChart, {
          type: "line", title: "Completed match results by matchday", yAxisTitle: "Matches",
          yAxisStepSize: 1,
        });
      }
      status.textContent = data.completedMatches
        ? `Showing ${data.completedMatches} completed matches and ${data.upcomingFixtures} upcoming fixtures.`
        : "No completed matches match these filters.";
    } catch (error) {
      if (!active || version !== loadVersion) return;
      status.textContent = error.message;
      status.classList.add("status-error");
      totalsTable.replaceChildren();
      tableHost.replaceChildren();
      destroyChart(canvas);
    }
  }

  createMatchFilters(filterHost, {
    leagues: leagueOptions,
    groups: groupOptions,
    fields: ["league", "group", "matchday", "dateFrom", "dateTo"],
    onApply: load,
  });
  const [, teamCleanup] = await Promise.all([
    load(filters),
    renderTeamComparisonView(teamHost, { embedded: true, signal }).catch((error) => {
      if (active) {
        const message = createElement("p", "view-status status-error", error.message);
        message.setAttribute("role", "alert");
        teamHost.replaceChildren(message);
      }
      return null;
    }),
  ]);
  cleanupTeam = teamCleanup;
  if (!active) cleanupTeam?.();
  return cleanup;
}
