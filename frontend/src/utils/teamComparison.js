function createRoleModel(label, results) {
  const { matchesPlayed, wins, draws, losses } = results;
  const unknown = matchesPlayed - wins - draws - losses;
  const state = matchesPlayed === 0 ? "empty" : wins + draws + losses === 0 ? "unavailable" : "ready";
  const labels = ["Wins", "Draws", "Losses"];
  const values = [wins, draws, losses];
  const colors = ["#176b70", "#687987", "#d05a3d"];
  if (unknown) {
    labels.push("Unknown");
    values.push(unknown);
    colors.push("#8d5ea6");
  }
  return {
    label, matchesPlayed, wins, draws, losses, unknown, state,
    chart: { labels, datasets: [{ label, data: values, backgroundColor: colors }] },
  };
}

export function createTeamComparisonModel(comparison) {
  return {
    teamName: comparison.team.teamName,
    roles: {
      home: createRoleModel("Home", comparison.home),
      away: createRoleModel("Away", comparison.away),
    },
  };
}
