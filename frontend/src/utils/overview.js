const MATCH_FILTER_KEYS = ["league", "group", "matchday", "dateFrom", "dateTo", "status", "teamId", "venueId"];
const OVERVIEW_FILTER_KEYS = ["league", "group", "matchday", "dateFrom", "dateTo"];

function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizePositiveInteger(value, label) {
  const text = normalizeText(value);
  if (!/^\d+$/.test(text) || !Number.isSafeInteger(Number(text)) || Number(text) < 1) {
    throw new Error(`${label} must be a positive integer.`);
  }
  return Number(text);
}

export function normalizeMatchFilters(values = {}) {
  const filters = {};
  for (const key of ["league", "group", "dateFrom", "dateTo"]) {
    const value = normalizeText(values[key]);
    if (value) filters[key] = value;
  }

  for (const [key, label] of [["matchday", "Matchday"], ["teamId", "Team ID"], ["venueId", "Venue ID"]]) {
    const value = values[key];
    if (value !== undefined && value !== null && value !== "") {
      filters[key] = normalizePositiveInteger(value, label);
    }
  }
  const status = normalizeText(values.status).toUpperCase();
  if (status) {
    if (!["FINISHED", "UPCOMING"].includes(status)) {
      throw new Error("Select a valid match status.");
    }
    filters.status = status;
  }
  for (const key of ["dateFrom", "dateTo"]) {
    if (filters[key] && !isValidDate(filters[key])) {
      throw new Error(`${key} must be a valid date.`);
    }
  }
  if (filters.dateFrom && filters.dateTo && filters.dateFrom > filters.dateTo) {
    throw new Error("Start date must be on or before end date.");
  }
  return Object.fromEntries(MATCH_FILTER_KEYS.filter((key) => filters[key] !== undefined).map((key) => [key, filters[key]]));
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export function normalizeOverviewFilters(values = {}) {
  const filters = normalizeMatchFilters(values);
  return Object.fromEntries(
    OVERVIEW_FILTER_KEYS.filter((key) => filters[key] !== undefined).map((key) => [key, filters[key]]),
  );
}

function formatMetric(value, { decimals = 0 } = {}) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return "Not available";
  return Number(value).toFixed(decimals);
}

export function createOverviewViewModel(data) {
  return {
    resultsChart: {
      labels: ["Home wins", "Draws", "Away wins"],
      values: [data.homeWins, data.draws, data.awayWins],
      description: "Completed match results by outcome.",
    },
    tableRows: [
      ["Completed matches", formatMetric(data.completedMatches)],
      ["Upcoming fixtures", formatMetric(data.upcomingFixtures)],
      ["Goals in completed matches", formatMetric(data.goals)],
      ["Average goals per completed match", formatMetric(data.averageGoalsPerMatch, { decimals: 2 })],
      ["Recorded attendance", formatMetric(data.attendance)],
    ],
  };
}
