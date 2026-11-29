function validateGroup(group) {
  if (
    !group
    || typeof group.leagueName !== "string"
    || !group.leagueName.trim()
    || typeof group.groupName !== "string"
    || !group.groupName.trim()
    || !Array.isArray(group.teams)
  ) {
    throw new Error("A valid competition group is required to build its goal trend.");
  }

  const teams = group.teams.map((team) => {
    if (
      !Number.isSafeInteger(team.teamId)
      || team.teamId < 1
      || typeof team.teamName !== "string"
      || !team.teamName.trim()
      || typeof team.teamCode !== "string"
    ) {
      throw new Error("The competition group contains an invalid team.");
    }
    return {
      teamId: team.teamId,
      teamName: team.teamName,
      teamCode: team.teamCode,
    };
  });

  return teams;
}

export function createTeamGoalTrend(group, matchdayRows) {
  const teams = validateGroup(group);
  if (!Array.isArray(matchdayRows)) {
    throw new Error("Group matchday goal data must be an array.");
  }

  const teamIds = new Set(teams.map((team) => team.teamId));
  const goalsByTeamAndMatchday = new Map();
  const unknownGoalsByTeam = new Map();
  const matchdays = new Set();

  for (const row of matchdayRows) {
    if (
      !row?.team
      || !Number.isSafeInteger(row.team.teamId)
      || !Number.isSafeInteger(row.goals)
      || row.goals < 0
      || (row.matchday !== null && (!Number.isSafeInteger(row.matchday) || row.matchday < 1))
    ) {
      throw new Error("Group matchday goal data contains an invalid row.");
    }
    if (!teamIds.has(row.team.teamId)) continue;

    if (row.matchday === null) {
      unknownGoalsByTeam.set(
        row.team.teamId,
        (unknownGoalsByTeam.get(row.team.teamId) ?? 0) + row.goals,
      );
      continue;
    }

    matchdays.add(row.matchday);
    let goalsByTeam = goalsByTeamAndMatchday.get(row.matchday);
    if (!goalsByTeam) {
      goalsByTeam = new Map();
      goalsByTeamAndMatchday.set(row.matchday, goalsByTeam);
    }
    goalsByTeam.set(
      row.team.teamId,
      (goalsByTeam.get(row.team.teamId) ?? 0) + row.goals,
    );
  }

  const orderedMatchdays = [...matchdays].sort((left, right) => left - right);
  const points = orderedMatchdays.map((matchday) => ({
    matchday,
    goals: teams.map((team) => goalsByTeamAndMatchday.get(matchday)?.get(team.teamId) ?? 0),
  }));
  const dataRows = teams.map((team) => ({
    ...team,
    matchdayGoals: orderedMatchdays.map((matchday) => ({
      matchday,
      goals: goalsByTeamAndMatchday.get(matchday)?.get(team.teamId) ?? 0,
    })),
    unknownMatchdayGoals: unknownGoalsByTeam.get(team.teamId) ?? 0,
  }));
  const unknownMatchdayGoals = [...unknownGoalsByTeam.values()]
    .reduce((total, goals) => total + goals, 0);
  const hasScoredGoals = points.some((point) => point.goals.some((goals) => goals > 0));
  const teamDetails = dataRows.map((team) => (
    `${team.teamName}: ${team.matchdayGoals.map(({ matchday, goals }) => (
      `Matchday ${matchday}: ${goals} goals`
    )).join(", ") || "no numbered matchday goals"}`
  ));
  const accessibleDescription = [
    `${group.groupName} in ${group.leagueName}.`,
    "Band thickness represents goals; vertical position is offset for readability.",
    ...teamDetails,
    ...(unknownMatchdayGoals
      ? [`${unknownMatchdayGoals} goals from unknown matchdays are excluded from the numbered chart.`]
      : []),
  ].join(" ");

  return {
    leagueName: group.leagueName,
    groupName: group.groupName,
    teams,
    matchdays: orderedMatchdays,
    points,
    dataRows,
    unknownMatchdayGoals,
    hasNumberedMatchdays: orderedMatchdays.length > 0,
    hasScoredGoals,
    accessibleDescription,
  };
}
