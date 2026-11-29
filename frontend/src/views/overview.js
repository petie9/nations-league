import { getOverview, getTeamAttemptsGoals } from "../api/overview.js";
import { destroyChart, renderChart } from "../components/chartFactory.js";
import { renderTeamGoalsVoronoi } from "../components/teamGoalsVoronoi.js";
import { createOverviewViewModel, createTeamAttemptsGoalsModel, createTeamConversionModel } from "../utils/overview.js";
import { renderTeamAttemptsGoalsScatter } from "../components/teamAttemptsGoalsScatter.js";
import { renderTeamConversionChart } from "../components/teamConversionChart.js";

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

export async function renderOverviewView(container, { signal } = {}) {
  const section = createElement("section", "view view-overview");
  section.append(createElement("p", "eyebrow", "Tournament dashboard"));
  section.append(createElement("h1", "view-title", "Tournament overview"));
  section.append(createElement(
    "p",
    "view-intro",
    "Explore tournament results and goals by matchday.",
  ));
  const status = createElement("p", "view-status");
  status.setAttribute("role", "status");
  const scatterPanel = createElement("section", "panel attempts-goals-panel");
  scatterPanel.append(createElement("h2", "", "Goals and attempts by team"));
  scatterPanel.append(createElement("p", "scatter-conversion-explanation", "Conversion is goals divided by total attempts, expressed as a percentage."));
  const scatterScope = createElement("p", "scatter-scope");
  const scatterStatus = createElement("p", "view-status", "Loading team statistics…");
  scatterStatus.setAttribute("role", "status");
  const scatterHost = createElement("div", "attempts-goals-host");
  const conversionHost = createElement("div", "team-conversion-host");
  const chartLayout = createElement("div", "attempts-goals-layout");
  chartLayout.append(scatterHost, conversionHost);
  scatterPanel.append(scatterScope, scatterStatus, chartLayout);
  const teamGoalsPanel = createElement("section", "panel");
  teamGoalsPanel.append(createElement("h2", "", "Goals by team"));
  const teamGoalsDescription = createElement("p", "visually-hidden");
  teamGoalsDescription.id = "overview-team-goals-description";
  const teamGoalsChartHost = createElement("div", "team-goals-chart");
  teamGoalsPanel.append(teamGoalsDescription, teamGoalsChartHost);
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
  goalsCanvas.id = "overview-goals-chart";
  goalsWrap.append(goalsCanvas);
  const goalsTable = createElement("div", "chart-table");
  goalsTable.id = "overview-goals-data";
  goalsPanel.append(goalsNote, goalsWrap, goalsTable);
  section.append(
    teamGoalsPanel,
    status,
    goalsPanel,
    resultsPanel,
    scatterPanel,
  );
  container.replaceChildren(section);

  let loadVersion = 0;
  let active = true;
  let cleanupTeamGoals = null;
  let cleanupScatter = null;
  function cleanup() {
    if (!active) return;
    active = false;
    loadVersion++;
    signal?.removeEventListener("abort", cleanup);
    destroyChart(canvas);
    destroyChart(goalsCanvas);
    cleanupTeamGoals?.();
    cleanupScatter?.();
  }
  if (signal?.aborted) {
    cleanup();
    return cleanup;
  }
  signal?.addEventListener("abort", cleanup, { once: true });
  async function loadScatter() {
    const version = loadVersion;
    cleanupScatter?.();
    cleanupScatter = null;
    scatterHost.replaceChildren();
    conversionHost.replaceChildren();
    scatterScope.textContent = "";
    scatterStatus.textContent = "Loading team statistics…";
    scatterStatus.classList.remove("status-error");
    try {
      const { data } = await getTeamAttemptsGoals();
      if (!active || version !== loadVersion) return;
      const model = createTeamAttemptsGoalsModel(data);
      scatterScope.textContent = model.excludedTeams ? `${model.excludedTeams} teams excluded.` : "";
      scatterStatus.textContent = model.points.length ? "" : "No eligible team statistics are available.";
      if (model.points.length) {
        cleanupScatter = renderTeamAttemptsGoalsScatter(scatterHost, model);
        renderTeamConversionChart(conversionHost, createTeamConversionModel(model.points));
      }
    } catch (error) {
      if (!active || version !== loadVersion) return;
      scatterStatus.textContent = error.message;
      scatterStatus.classList.add("status-error");
      scatterHost.replaceChildren();
      conversionHost.replaceChildren();
    }
  }
  async function load() {
    const version = ++loadVersion;
    status.textContent = "Loading tournament data…";
    status.classList.remove("status-error");
    resultsSummary.textContent = "";
    tableHost.replaceChildren();
    goalsTable.replaceChildren();
    cleanupTeamGoals?.();
    cleanupTeamGoals = null;
    teamGoalsChartHost.replaceChildren();
    teamGoalsDescription.textContent = "";
    goalsNote.textContent = "";
    goalsWrap.hidden = true;
    destroyChart(canvas);
    destroyChart(goalsCanvas);
    try {
      const response = await getOverview();
      if (!active || version !== loadVersion) return;
      const data = response.data;
      const model = createOverviewViewModel(data);
      cleanupTeamGoals = renderTeamGoalsVoronoi(teamGoalsChartHost, model.teamGoalsChart);
      if (model.goalsChart.labels.length) {
        goalsWrap.hidden = false;
        renderChart(goalsCanvas, goalsTable, model.goalsChart, {
          type: "bar",
          title: "Goals by matchday",
          xAxisTitle: "Matchday",
          yAxisTitle: "Goals",
          yAxisStepSize: 1,
          stacked: true,
          includeDataTable: false,
          accessibleDescription: model.goalsAccessibleDescription,
          showSegmentValues: true,
        });
      } else {
        goalsWrap.hidden = true;
        goalsNote.textContent = "No completed matchday goals with complete scores.";
      }
      if (model.incompleteGoalMatches) {
        const note = `${model.incompleteGoalMatches} incomplete-score match${model.incompleteGoalMatches === 1 ? "" : "es"} excluded from both goal charts.`;
        goalsNote.textContent = note;
      }
      resultsSummary.textContent = model.resultsSummary;
      if (data.completedMatches) {
        renderChart(canvas, tableHost, model.resultsChart, {
          type: "line", title: "Completed match results by matchday", yAxisTitle: "Matches",
          yAxisStepSize: 1,
          includeDataTable: false,
          accessibleDescription: model.resultsAccessibleDescription,
        });
      }
      status.textContent = data.completedMatches
        ? `Showing ${data.completedMatches} completed matches and ${data.upcomingFixtures} upcoming fixtures.`
        : "No completed matches are available.";
    } catch (error) {
      if (!active || version !== loadVersion) return;
      status.textContent = error.message;
      status.classList.add("status-error");
      tableHost.replaceChildren();
      goalsTable.replaceChildren();
      cleanupTeamGoals?.();
      cleanupTeamGoals = null;
      teamGoalsChartHost.replaceChildren();
      teamGoalsDescription.textContent = "";
      goalsNote.textContent = "";
      goalsWrap.hidden = true;
      destroyChart(canvas);
      destroyChart(goalsCanvas);
    }
  }

  const overviewLoad = load();
  await Promise.all([overviewLoad, loadScatter()]);
  return cleanup;
}
