import { getOverview, getStandings } from "../api/overview.js";
import { createMatchFilters } from "../components/filters.js";
import { destroyChart, renderChart } from "../components/chartFactory.js";
import { createOverviewViewModel, normalizeOverviewFilters } from "../utils/overview.js";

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

export async function renderOverviewView(container) {
  const section = createElement("section", "view view-overview");
  section.append(createElement("p", "eyebrow", "Tournament dashboard"));
  section.append(createElement("h1", "view-title", "Tournament overview"));
  section.append(createElement(
    "p",
    "view-intro",
    "Explore completed results, upcoming fixtures, goals, attendance, and group standings.",
  ));
  const filterHost = createElement("div", "filter-panel");
  const status = createElement("p", "view-status");
  status.setAttribute("role", "status");
  const resultsPanel = createElement("section", "panel");
  resultsPanel.append(createElement("h2", "", "Completed match results"));
  const chartWrap = createElement("div", "chart-wrap");
  const canvas = document.createElement("canvas");
  const tableHost = createElement("div", "chart-table");
  tableHost.id = "overview-results-table";
  chartWrap.append(canvas);
  resultsPanel.append(chartWrap, tableHost);
  const totalsPanel = createElement("section", "panel");
  totalsPanel.append(createElement("h2", "", "Tournament totals"));
  const totalsTable = createElement("div", "table-scroll");
  totalsPanel.append(totalsTable);
  section.append(filterHost, status, resultsPanel, totalsPanel);
  container.replaceChildren(section);

  let filters = {};
  const standingsResponse = await getStandings();
  const leagueOptions = [...new Set(standingsResponse.data.map((item) => item.leagueName))];
  const groupOptions = [...new Set(standingsResponse.data.map((item) => item.groupName))];

  async function load(nextFilters) {
    filters = normalizeOverviewFilters(nextFilters);
    status.textContent = "Loading tournament data…";
    status.classList.remove("status-error");
    try {
      const response = await getOverview(filters);
      const data = response.data;
      renderOverviewTable(totalsTable, data);
      renderChart(
        canvas,
        tableHost,
        {
          labels: ["Home wins", "Draws", "Away wins"],
          datasets: [{
            label: "Completed matches",
            data: [data.homeWins, data.draws, data.awayWins],
            backgroundColor: ["#e76f51", "#8796a5", "#2a9d8f"],
          }],
        },
        { title: "Completed match results", yAxisTitle: "Matches" },
      );
      status.textContent = data.completedMatches
        ? `Showing ${data.completedMatches} completed matches and ${data.upcomingFixtures} upcoming fixtures.`
        : "No completed matches match these filters.";
    } catch (error) {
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
  await load(filters);
  return () => {
    destroyChart(canvas);
  };
}
