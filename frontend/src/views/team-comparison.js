import { getStandings } from "../api/overview.js";
import { getTeamHomeAway, getTeams } from "../api/teams.js";
import { createMatchFilters } from "../components/filters.js";
import { destroyChart, renderChart } from "../components/chartFactory.js";
import { createTeamComparisonModel } from "../utils/teamComparison.js";

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderResultsTable(container, roles) {
  const table = document.createElement("table");
  table.append(node("caption", "", "Home and away completed match results"));
  const head = document.createElement("thead");
  const header = document.createElement("tr");
  for (const label of ["Result", "Home", "Away"]) {
    const th = node("th", "", label);
    th.scope = "col";
    header.append(th);
  }
  head.append(header);
  const body = document.createElement("tbody");
  for (const [label, key] of [["Completed matches", "matchesPlayed"], ["Wins", "wins"], ["Draws", "draws"], ["Losses", "losses"], ["Unknown", "unknown"]]) {
    const row = document.createElement("tr");
    const th = node("th", "", label);
    th.scope = "row";
    row.append(th, node("td", "", String(roles.home[key])), node("td", "", String(roles.away[key])));
    body.append(row);
  }
  table.append(head, body);
  container.replaceChildren(table);
}

export async function renderTeamComparisonView(container, { embedded = false, signal } = {}) {
  const section = node("section", "view view-team-comparison");
  section.append(node("p", "eyebrow", "Team results"));
  section.append(node(embedded ? "h2" : "h1", "view-title", "Home and away results"));
  section.append(node(
    "p",
    "view-intro",
    "Completed results by venue role.",
  ));
  const selectorField = node("label", "team-selector");
  selectorField.append(node("span", "", "National team"));
  const selector = document.createElement("select");
  selectorField.append(selector);
  const filterHost = node("div", "filter-panel");
  const status = node("p", "view-status");
  status.setAttribute("role", "status");
  const panel = node("section", "panel");
  panel.append(node("h2", "", "Completed match results by venue role"));
  const charts = node("div", "team-result-charts");
  const roleViews = {};
  for (const role of ["home", "away"]) {
    const region = node("section", "team-role");
    region.append(node("h3", "", role === "home" ? "Home" : "Away"));
    const roleStatus = node("p", "view-status");
    roleStatus.setAttribute("aria-live", "polite");
    const canvas = document.createElement("canvas");
    const chartWrap = node("div", "chart-wrap team-doughnut-wrap");
    const description = node("div");
    chartWrap.append(canvas);
    region.append(roleStatus, chartWrap, description);
    charts.append(region);
    roleViews[role] = { canvas, chartWrap, roleStatus, description };
  }
  const tableHost = node("div", "chart-table");
  tableHost.id = "team-results-data";
  panel.append(charts, tableHost);
  section.append(selectorField, node("h3", "filter-heading", "Team result filters"), filterHost, status, panel);
  container.replaceChildren(section);

  let filters = {};
  let resultVersion = 0;
  let active = true;
  function cleanup() {
    if (!active) return;
    active = false;
    resultVersion++;
    signal?.removeEventListener("abort", cleanup);
    for (const view of Object.values(roleViews)) destroyChart(view.canvas);
  }
  if (signal?.aborted) {
    cleanup();
    return cleanup;
  }
  signal?.addEventListener("abort", cleanup, { once: true });
  const [teamResponse, standingsResponse] = await Promise.all([getTeams(), getStandings()]);
  if (!active) return cleanup;
  const teams = teamResponse.data;
  if (teams.length === 0) {
    status.textContent = "No teams are available in the imported archive.";
    return cleanup;
  }
  for (const team of teams) {
    const option = node("option", "", `${team.teamName} (${team.teamCode})`);
    option.value = String(team.teamId);
    selector.append(option);
  }

  const leagues = [...new Set(standingsResponse.data.map((item) => item.leagueName))];
  const groups = [...new Set(standingsResponse.data.map((item) => item.groupName))];
  async function load() {
    const teamId = Number(selector.value);
    if (!teamId) return;
    const version = ++resultVersion;
    status.classList.remove("status-error");
    status.textContent = "Loading completed home and away results…";
    tableHost.replaceChildren();
    for (const view of Object.values(roleViews)) {
      view.roleStatus.textContent = "";
      view.chartWrap.hidden = true;
      destroyChart(view.canvas);
    }
    try {
      const response = await getTeamHomeAway(teamId, filters);
      if (!active || version !== resultVersion) return;
      const model = createTeamComparisonModel(response.data);
      for (const [role, view] of Object.entries(roleViews)) {
        const roleModel = model.roles[role];
        if (roleModel.state === "ready") {
          view.chartWrap.hidden = false;
          renderChart(view.canvas, view.description, roleModel.chart, {
            type: "doughnut",
            title: `${model.teamName}: ${role} results`,
            includeDataTable: false,
            accessibleDescription: `See the home and away results table for exact ${role} counts.`,
          });
        } else {
          view.roleStatus.textContent = roleModel.state === "empty"
            ? `No completed ${role} matches match the selected filters.`
            : `Completed ${role} match results are unavailable.`;
        }
      }
      renderResultsTable(tableHost, model.roles);
      status.textContent = `${model.teamName} · completed matches`;
    } catch (error) {
      if (!active || version !== resultVersion) return;
      status.textContent = error.message;
      status.classList.add("status-error");
      for (const view of Object.values(roleViews)) {
        view.roleStatus.textContent = "";
        view.chartWrap.hidden = true;
        destroyChart(view.canvas);
      }
      tableHost.replaceChildren();
    }
  }

  selector.addEventListener("change", load);
  const teamFilterForm = createMatchFilters(filterHost, {
    leagues,
    groups,
    onApply: (nextFilters) => {
      filters = nextFilters;
      load();
    },
  });
  teamFilterForm.setAttribute("aria-label", "Filter team results");
  await load();
  return cleanup;
}
