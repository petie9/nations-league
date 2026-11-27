const MATCH_FILTER_KEYS = ["league", "group", "matchday", "dateFrom", "dateTo", "status", "teamId", "venueId"];
const OVERVIEW_FILTER_KEYS = ["league", "group", "matchday", "dateFrom", "dateTo"];

function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizePositiveInteger(value, label) {
  const text = typeof value === "number" ? String(value) : normalizeText(value);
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
  const buckets = data.resultsByMatchday;
  const goalRows = data.goalsByMatchday.map((bucket) => ({
    label: bucket.matchday === null ? "Unknown matchday" : `Matchday ${bucket.matchday}`,
    value: bucket.goals,
    status: !bucket.scoredMatches ? "Unavailable" : bucket.missingScoreMatches ? "Partial" : "Complete",
  }));
  const orderedGoals = data.goalsByMatchday.filter((bucket) => bucket.matchday !== null);
  const unknown = buckets.reduce((total, bucket) => total + bucket.unknownResults, 0);
  const series = [
    ["Home wins", "homeWins", "#e76f51"],
    ["Draws", "draws", "#687987"],
    ["Away wins", "awayWins", "#176b70"],
    ...(unknown ? [["Unknown results", "unknownResults", "#8d5ea6"]] : []),
  ];
  return {
    goalRows,
    goalsChart: {
      labels: orderedGoals.map((bucket) => `Matchday ${bucket.matchday}`),
      datasets: [{
        label: "Goals",
        data: orderedGoals.map((bucket) => bucket.goals),
        borderColor: "#176b70",
        backgroundColor: "#176b70",
        pointRadius: 5,
        pointStyle: orderedGoals.map((bucket) => bucket.missingScoreMatches ? "triangle" : "circle"),
      }],
    },
    resultsChart: {
      labels: buckets.map((bucket) => bucket.matchday === null ? "Unknown matchday" : `Matchday ${bucket.matchday}`),
      datasets: series.map(([label, key, color]) => ({
        label, data: buckets.map((bucket) => bucket[key]), borderColor: color, backgroundColor: color,
      })),
    },
    resultsSummary: `${data.homeWins} home wins, ${data.draws} draws, ${data.awayWins} away wins${unknown ? `, ${unknown} unknown results` : ""}.`,
    tableRows: [
      ["Completed matches", formatMetric(data.completedMatches)],
      ["Upcoming fixtures", formatMetric(data.upcomingFixtures)],
      ["Goals in completed matches", formatMetric(data.goals)],
      ["Average goals per completed match", formatMetric(data.averageGoalsPerMatch, { decimals: 2 })],
      ["Recorded attendance", formatMetric(data.attendance)],
    ],
  };
}
