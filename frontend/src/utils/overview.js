const MATCH_FILTER_KEYS = ["league", "group", "matchday", "dateFrom", "dateTo", "status", "teamId", "venueId"];
const OVERVIEW_FILTER_KEYS = ["league", "group", "matchday", "dateFrom", "dateTo"];

function decimalParts(value) {
  const [mantissa, exponent = "0"] = String(value).split("e");
  const [whole, fraction = ""] = mantissa.split(".");
  return { digits: BigInt(whole + fraction), exponent: Number(exponent) - fraction.length };
}

export function formatShotConversion(goals, attempts) {
  if (attempts === 0) return "unavailable";
  const goalParts = decimalParts(goals);
  const attemptParts = decimalParts(attempts);
  const exponent = goalParts.exponent - attemptParts.exponent;
  const numerator = goalParts.digits * 1000n * 10n ** BigInt(Math.max(0, exponent));
  const denominator = attemptParts.digits * 10n ** BigInt(Math.max(0, -exponent));
  const tenths = (numerator + denominator / 2n) / denominator;
  return `${tenths / 10n}.${tenths % 10n}%`;
}

export function createTeamConversionModel(teams) {
  const rows = [];
  const unavailable = [];
  for (const point of teams) {
    if (point.attempts === 0) {
      unavailable.push(point.team);
    } else {
      const conversion = formatShotConversion(point.goals, point.attempts);
      rows.push({ team: point.team, conversion, rate: BigInt(conversion.replace(/[.%]/g, "")) });
    }
  }
  const byName = (left, right) => left.teamName.localeCompare(right.teamName) || left.teamId - right.teamId;
  rows.sort((left, right) => (
    left.rate === right.rate ? byName(left.team, right.team) : left.rate > right.rate ? -1 : 1
  ));
  unavailable.sort(byName);
  const maximum = rows[0]?.rate ?? 0n;
  return {
    rows: rows.map(({ team, conversion, rate }) => ({
      team,
      conversion,
      width: maximum === 0n ? 0 : Number((rate * 1000n + maximum / 2n) / maximum) / 10,
    })),
    unavailable,
  };
}

export function createTeamAttemptsGoalsModel(data) {
  const groups = [];
  const byCoordinate = new Map();
  for (const point of data.teams) {
    const key = `${point.attempts},${point.goals}`;
    let group = byCoordinate.get(key);
    if (!group) {
      group = { attempts: point.attempts, goals: point.goals, teams: [] };
      byCoordinate.set(key, group);
      groups.push(group);
    }
    group.teams.push(point);
  }
  return {
    points: data.teams,
    groups,
    xMax: Math.max(1, ...data.teams.map((point) => point.attempts)),
    yMax: Math.max(1, ...data.teams.map((point) => point.goals)),
    excludedTeams: data.excludedTeams,
  };
}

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

function createTeamGoalsChart(teamGoals) {
  const totalsByTeam = new Map();
  for (const row of teamGoals) {
    const existing = totalsByTeam.get(row.team.teamId);
    if (existing) {
      existing.goals += row.goals;
    } else {
      totalsByTeam.set(row.team.teamId, {
        teamId: row.team.teamId,
        teamName: row.team.teamName,
        teamCode: row.team.teamCode,
        goals: row.goals,
      });
    }
  }
  const dataRows = [...totalsByTeam.values()].sort((left, right) => (
    left.teamName.localeCompare(right.teamName) || left.teamId - right.teamId
  ));
  const cells = dataRows.filter((team) => team.goals > 0);
  return {
    cells,
    dataRows,
    accessibleDescription: dataRows.length
      ? dataRows.map((team) => `${team.teamName}: ${team.goals} goals.`).join(" ")
      : "No completed team goals are available.",
  };
}

export function createOverviewViewModel(data) {
  const buckets = data.resultsByMatchday;
  const teamGoalsChart = createTeamGoalsChart(data.teamGoals);
  const scoredGoals = data.goalsByMatchday.filter((bucket) => bucket.scoredMatches > 0);
  const goalsAccessibleDescription = scoredGoals.length
    ? scoredGoals.map((bucket) => {
      const label = bucket.matchday === null ? "Unknown matchday" : `Matchday ${bucket.matchday}`;
      return `${label}: Home goals ${bucket.homeGoals}, Away goals ${bucket.awayGoals}.`;
    }).join(" ")
    : "No completed matchday goals with complete scores.";
  const unknown = buckets.reduce((total, bucket) => total + bucket.unknownResults, 0);
  const incompleteGoalMatches = data.goalsByMatchday.reduce(
    (total, bucket) => total + bucket.missingScoreMatches,
    0,
  );
  const series = [
    ["Home wins", "homeWins", "#e76f51"],
    ["Draws", "draws", "#687987"],
    ["Away wins", "awayWins", "#176b70"],
    ...(unknown ? [["Unknown results", "unknownResults", "#8d5ea6"]] : []),
  ];
  const resultsAccessibleDescription = buckets.length
    ? buckets.map((bucket) => {
      const label = bucket.matchday === null ? "Unknown matchday" : `Matchday ${bucket.matchday}`;
      const outcomes = `Home wins ${bucket.homeWins}, Draws ${bucket.draws}, Away wins ${bucket.awayWins}`;
      return `${label}: ${outcomes}${bucket.unknownResults ? `, Unknown results ${bucket.unknownResults}` : ""}.`;
    }).join(" ")
    : "No completed match results are available.";
  return {
    teamGoalsChart,
    goalsAccessibleDescription,
    resultsAccessibleDescription,
    goalsChart: {
      labels: scoredGoals.map((bucket) => (
        bucket.matchday === null ? "Unknown matchday" : `Matchday ${bucket.matchday}`
      )),
      datasets: [
        {
          label: "Home goals",
          data: scoredGoals.map((bucket) => bucket.homeGoals),
          borderColor: "#2563a6",
          backgroundColor: "#2563a6",
        },
        {
          label: "Away goals",
          data: scoredGoals.map((bucket) => bucket.awayGoals),
          borderColor: "#28704a",
          backgroundColor: "#28704a",
        },
      ],
    },
    resultsChart: {
      labels: buckets.map((bucket) => bucket.matchday === null ? "Unknown matchday" : `Matchday ${bucket.matchday}`),
      datasets: series.map(([label, key, color]) => ({
        label, data: buckets.map((bucket) => bucket[key]), borderColor: color, backgroundColor: color,
      })),
    },
    resultsSummary: `${data.homeWins} home wins, ${data.draws} draws, ${data.awayWins} away wins${unknown ? `, ${unknown} unknown results` : ""}.`,
    incompleteGoalMatches,
  };
}
