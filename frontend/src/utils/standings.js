const SERIES_COLORS = [
  "#176b70",
  "#e76f51",
  "#5062a3",
  "#bb7d18",
  "#803f79",
  "#3f7b50",
  "#a43f47",
  "#52758a",
];

export function getStandingsGroups(rows = []) {
  const groups = new Map();
  for (const row of rows) {
    if (!row.leagueName || !row.groupName) continue;
    const key = `${row.leagueName.toLocaleLowerCase("en")}|${row.groupName.toLocaleLowerCase("en")}`;
    if (groups.has(key)) continue;
    groups.set(key, {
      leagueName: row.leagueName,
      groupName: row.groupName,
      groupCode: row.groupName.replace(/^group\s+/i, "").trim().toUpperCase(),
    });
  }
  return [...groups.values()];
}

export function findStandingsGroup(groups, query) {
  const normalized = typeof query === "string"
    ? query.trim().replace(/\s+/g, " ").replace(/^group\s+/i, "").toUpperCase()
    : "";
  if (!normalized) return null;

  const matches = groups.filter((group) => group.groupCode === normalized);
  return matches.length === 1 ? matches[0] : null;
}

export function getCountrySuggestions(rankings, query) {
  const search = typeof query === "string" ? query.trim().toLocaleLowerCase("en") : "";
  if (!Array.isArray(rankings?.groups)) return [];

  const teamsById = new Map();
  for (const group of rankings.groups) {
    for (const team of group.teams || []) {
      if (typeof team.teamName !== "string") continue;
      const key = team.teamId ?? team.teamName;
      if (!teamsById.has(key)) {
        teamsById.set(key, {
          teamId: team.teamId,
          teamName: team.teamName,
          leagueName: group.leagueName,
          groupName: group.groupName,
        });
      }
    }
  }

  return [...teamsById.values()]
    .filter((team) => !search || team.teamName.toLocaleLowerCase("en").includes(search))
    .sort((left, right) => left.teamName.localeCompare(right.teamName, "en", { sensitivity: "base" })
      || String(left.teamId).localeCompare(String(right.teamId), "en"));
}

export function createStandingsHistoryChartData(history = {}) {
  const matchdays = history.matchdays || history.series?.[0]?.matchdays.map((item) => item.matchday) || [];
  return {
    labels: matchdays.map((matchday) => `Matchday ${matchday}`),
    datasets: (history.series || []).map((series, index) => {
      const positions = new Map(series.matchdays.map((item) => [item.matchday, item.position]));
      return {
        label: series.team.teamName,
        data: matchdays.map((matchday) => positions.get(matchday) ?? null),
        borderColor: SERIES_COLORS[index % SERIES_COLORS.length],
        backgroundColor: SERIES_COLORS[index % SERIES_COLORS.length],
        pointRadius: 3,
        tension: 0.15,
        spanGaps: false,
        fill: false,
      };
    }),
  };
}
