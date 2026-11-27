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

export async function renderTeamComparisonView(container) {
  const section = node("section", "view view-team-comparison");
  section.append(node("p", "eyebrow", "Team results"));
  section.append(node("h1", "view-title", "Home and away results"));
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
  section.append(selectorField, filterHost, status, panel);
  container.replaceChildren(section);

  const [teamResponse, standingsResponse] = await Promise.all([getTeams(), getStandings()]);
  const teams = teamResponse.data;
  if (teams.length === 0) {
    status.textContent = "No teams are available in the imported archive.";
    return;
  }
  for (const team of teams) {
    const option = node("option", "", `${team.teamName} (${team.teamCode})`);
    option.value = String(team.teamId);
    selector.append(option);
  }

  const leagues = [...new Set(standingsResponse.data.map((item) => item.leagueName))];
  const groups = [...new Set(standingsResponse.data.map((item) => item.groupName))];
  let filters = {};

  async function load() {
    const teamId = Number(selector.value);
    if (!teamId) return;
    status.classList.remove("status-error");
    status.textContent = "Loading completed home and away results…";
    try {
      const response = await getTeamHomeAway(teamId, filters);
      const model = createTeamComparisonModel(response.data);
      roleStatus.textContent = `${model.homeStatus} ${model.awayStatus}`;
      renderChart(canvas, tableHost, model.resultsChart, {
        type: "bar",
        title: `${model.teamName}: home and away wins, draws, and losses`,
        yAxisTitle: "Completed matches",
      });
      status.textContent = `${model.teamName}: home and away results use completed matches only.`;
    } catch (error) {
      status.textContent = error.message;
      status.classList.add("status-error");
      roleStatus.textContent = "";
      tableHost.replaceChildren();
      destroyChart(canvas);
    }
  }

  selector.addEventListener("change", load);
  createMatchFilters(filterHost, {
    leagues,
    groups,
    onApply: (nextFilters) => {
      filters = nextFilters;
      load();
    },
  });
  await load();
  return () => destroyChart(canvas);
}
