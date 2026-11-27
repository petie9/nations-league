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

function renderGoalDetails(container, rows) {
  const details = createElement("details", "goal-details");
  details.append(createElement("summary", "", "Goal values"));
  const table = document.createElement("table");
  const header = document.createElement("tr");
  for (const label of ["Matchday", "Goals", "Completeness"]) {
    const cell = createElement("th", "", label);
    cell.scope = "col";
    header.append(cell);
  }
  const head = document.createElement("thead");
  head.append(header);
  const body = document.createElement("tbody");
  for (const row of rows) {
    const tr = document.createElement("tr");
    const label = createElement("th", "", row.label);
    label.scope = "row";
    tr.append(label, createElement("td", "", row.value === null ? "Not available" : String(row.value)),
      createElement("td", "", row.status));
    body.append(tr);
  }
  table.append(head, body);
  details.append(table);
  container.replaceChildren(details);
}

export async function renderOverviewView(container, { signal } = {}) {
  const section = createElement("section", "view view-overview");
  section.append(createElement("p", "eyebrow", "Tournament dashboard"));
  section.append(createElement("h1", "view-title", "Tournament overview"));
  section.append(createElement(
    "p",
    "view-intro",
    "Explore tournament results and team home and away performance.",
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
  const goalsPanel = createElement("section", "panel");
  goalsPanel.append(createElement("h2", "", "Goals by matchday"));
  const goalsNote = createElement("p", "goals-note");
  const goalsWrap = createElement("div", "chart-wrap");
  const goalsCanvas = document.createElement("canvas");
  goalsWrap.append(goalsCanvas);
  const goalsTable = createElement("div", "chart-table");
  goalsTable.id = "overview-goals-data";
  goalsPanel.append(goalsNote, goalsWrap, goalsTable);
  const totalsPanel = createElement("section", "panel");
  totalsPanel.append(createElement("h2", "", "Tournament totals"));
  const totalsTable = createElement("div", "table-scroll");
  totalsPanel.append(totalsTable);
  const teamHost = createElement("div", "overview-team-host");
  section.append(createElement("h2", "filter-heading", "Tournament filters"), filterHost, status, goalsPanel, resultsPanel, totalsPanel, teamHost);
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
    destroyChart(goalsCanvas);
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
    goalsTable.replaceChildren();
    goalsNote.textContent = "";
    destroyChart(canvas);
    destroyChart(goalsCanvas);
    try {
      const response = await getOverview(filters);
      if (!active || version !== loadVersion) return;
      const data = response.data;
      const model = createOverviewViewModel(data);
      renderOverviewTable(totalsTable, data);
      if (model.goalsChart.datasets[0].data.some((value) => value !== null)) {
        goalsWrap.hidden = false;
        renderChart(goalsCanvas, goalsTable, model.goalsChart, {
          type: "line", title: "Goals scored by matchday", yAxisTitle: "Goals", yAxisStepSize: 1,
        });
      } else {
        goalsWrap.hidden = true;
      }
      if (model.goalRows.length) {
        renderGoalDetails(goalsTable, model.goalRows);
        goalsNote.textContent = model.goalRows.some((row) => row.status !== "Complete")
          ? "Triangles: partial scores; gaps: unavailable."
          : "";
      } else {
        goalsNote.textContent = "No completed matchday goals.";
      }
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
      goalsTable.replaceChildren();
      goalsNote.textContent = "";
      destroyChart(canvas);
      destroyChart(goalsCanvas);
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
