import { getStandings } from "../api/overview.js";
import { getTeamHomeAway, getTeams, getTeamTravel } from "../api/teams.js";
import { renderTeamTravel } from "../components/teamTravel.js";
import { createMatchFilters } from "../components/filters.js";
import { destroyChart, renderChart } from "../components/chartFactory.js";
import { createTeamComparisonModel } from "../utils/teamComparison.js";

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

export async function renderTeamComparisonView(container, { embedded = false, signal } = {}) {
  const section = node("section", "view view-team-comparison");
  section.append(node("p", "eyebrow", "Team results"));
  section.append(node(embedded ? "h2" : "h1", "view-title", "Home and away results"));
  section.append(node(
    "p",
    "view-intro",
    "Compare only completed home and away wins, draws, and losses. Competition and matchday filters apply to both groups.",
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
  const roleStatus = node("p", "view-status");
  roleStatus.setAttribute("aria-live", "polite");
  const canvas = document.createElement("canvas");
  const tableHost = node("div", "chart-table");
  tableHost.id = "team-results-data";
  const chartWrap = node("div", "chart-wrap");
  chartWrap.append(canvas);
  panel.append(roleStatus, chartWrap, tableHost);
  const travelPanel = node("section", "panel team-travel-panel");
  travelPanel.append(node("h2", "", "Estimated team travel"));
  const travelStatus = node("p", "view-status");
  travelStatus.setAttribute("role", "status");
  const travelContent = node("div", "team-travel-content");
  travelPanel.append(travelStatus, travelContent);
  section.append(selectorField, node("h3", "filter-heading", "Team result filters"), filterHost, status, panel, travelPanel);
  container.replaceChildren(section);

  let filters = {};
  let resultVersion = 0;
  let travelVersion = 0;
  let active = true;
  function cleanup() {
    if (!active) return;
    active = false;
    resultVersion++;
    travelVersion++;
    signal?.removeEventListener("abort", cleanup);
    destroyChart(canvas);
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
    roleStatus.textContent = "";
    tableHost.replaceChildren();
    destroyChart(canvas);
    try {
      const response = await getTeamHomeAway(teamId, filters);
      if (!active || version !== resultVersion) return;
      const model = createTeamComparisonModel(response.data);
      roleStatus.textContent = `${model.homeStatus} ${model.awayStatus}`;
      renderChart(canvas, tableHost, model.resultsChart, {
        type: "bar",
        title: `${model.teamName}: home and away wins, draws, and losses`,
        yAxisTitle: "Completed matches",
      });
      status.textContent = `${model.teamName}: home and away results use completed matches only.`;
    } catch (error) {
      if (!active || version !== resultVersion) return;
      status.textContent = error.message;
      status.classList.add("status-error");
      roleStatus.textContent = "";
      tableHost.replaceChildren();
      destroyChart(canvas);
    }
  }

  async function loadTravel() {
    const teamId = Number(selector.value);
    if (!teamId) return;
    const version = ++travelVersion;
    travelStatus.classList.remove("status-error");
    travelStatus.textContent = "Loading estimated travel…";
    travelContent.replaceChildren();
    try {
      const response = await getTeamTravel(teamId);
      if (!active || version !== travelVersion) return;
      renderTeamTravel(travelContent, response.data);
      travelStatus.textContent = "";
    } catch (error) {
      if (!active || version !== travelVersion) return;
      travelStatus.textContent = error.message;
      travelStatus.classList.add("status-error");
    }
  }

  selector.addEventListener("change", () => {
    load();
    loadTravel();
  });
  const teamFilterForm = createMatchFilters(filterHost, {
    leagues,
    groups,
    onApply: (nextFilters) => {
      filters = nextFilters;
      load();
    },
  });
  teamFilterForm.setAttribute("aria-label", "Filter team results");
  await Promise.all([load(), loadTravel()]);
  return cleanup;
}
