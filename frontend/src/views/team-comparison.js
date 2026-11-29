import { getTeamHomeAway } from "../api/teams.js";
import { destroyChart, renderChart } from "../components/chartFactory.js";
import { createTeamComparisonModel } from "../utils/teamComparison.js";

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createRoleCounts(role) {
  const counts = node("ul", "team-result-counts");
  for (const [label, key] of [["Wins", "wins"], ["Draws", "draws"], ["Losses", "losses"], ["Unknown", "unknown"]]) {
    counts.append(node("li", "", `${label}: ${role[key]}`));
  }
  return counts;
}

export function renderTeamComparisonView(container) {
  const section = node("section", "view view-team-comparison");
  section.append(node("p", "eyebrow", "Team results"));
  section.append(node("h2", "view-title", "Home and away results"));
  section.append(node(
    "p",
    "view-intro",
    "Completed results by venue role.",
  ));
  const status = node("p", "view-status", "Select a country to see its home and away results.");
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
    chartWrap.hidden = true;
    const overlay = node("div", "team-result-overlay");
    overlay.setAttribute("aria-hidden", "true");
    const description = node("div");
    const counts = node("div");
    chartWrap.append(canvas, overlay);
    region.append(roleStatus, chartWrap, description, counts);
    charts.append(region);
    roleViews[role] = { canvas, chartWrap, overlay, roleStatus, description, counts };
  }
  panel.append(charts);
  section.append(status, panel);
  container.replaceChildren(section);

  let selectedTeam = null;
  let resultVersion = 0;
  let active = true;
  function cleanup() {
    if (!active) return;
    active = false;
    resultVersion++;
    clearResults();
  }
  function clearResults() {
    for (const view of Object.values(roleViews)) {
      view.roleStatus.textContent = "";
      view.counts.replaceChildren();
      view.description.replaceChildren();
      view.overlay.replaceChildren();
      view.overlay.style.visibility = "hidden";
      view.chartWrap.hidden = true;
      destroyChart(view.canvas);
    }
  }
  async function load() {
    const version = ++resultVersion;
    status.classList.remove("status-error");
    clearResults();
    if (!selectedTeam) {
      status.textContent = "Select a country to see its home and away results.";
      return;
    }
    const teamId = selectedTeam.teamId;
    status.textContent = "Loading completed home and away results…";
    try {
      const response = await getTeamHomeAway(teamId);
      if (!active || version !== resultVersion) return;
      const model = createTeamComparisonModel(response.data);
      for (const [role, view] of Object.entries(roleViews)) {
        const roleModel = model.roles[role];
        const summary = node("p", "team-result-summary", `${roleModel.matchesPlayed} completed matches`);
        if (roleModel.state === "ready") {
          view.chartWrap.hidden = false;
          view.overlay.replaceChildren(createRoleCounts(roleModel));
          renderChart(view.canvas, view.description, roleModel.chart, {
            type: "doughnut",
            title: `${model.teamName}: ${role} results`,
            includeDataTable: false,
            centerOverlay: view.overlay,
            accessibleDescription: `${model.teamName} ${roleModel.label}: ${roleModel.matchesPlayed} completed matches. Wins: ${roleModel.wins}, Draws: ${roleModel.draws}, Losses: ${roleModel.losses}, Unknown: ${roleModel.unknown}.`,
          });
          view.counts.replaceChildren(summary);
        } else {
          view.roleStatus.textContent = roleModel.state === "empty"
            ? `No completed ${role} matches are available.`
            : `Completed ${role} match results are unavailable.`;
          view.counts.replaceChildren(summary, createRoleCounts(roleModel));
        }
      }
      status.textContent = `${model.teamName} · completed matches`;
    } catch (error) {
      if (!active || version !== resultVersion) return;
      status.textContent = error.message;
      status.classList.add("status-error");
      clearResults();
    }
  }

  return {
    setTeam(team) {
      selectedTeam = team;
      load();
    },
    cleanup,
  };
}
