function roleStatus(role, matchesPlayed) {
  if (matchesPlayed === 0) {
    return `No completed ${role.toLowerCase()} matches match the selected filters.`;
  }
  return `${matchesPlayed} completed ${role.toLowerCase()} matches match the selected filters.`;
}

export function createTeamComparisonModel(comparison) {
  const { home, away } = comparison;
  return {
    teamName: comparison.team.teamName,
    homeStatus: roleStatus("home", home.matchesPlayed),
    awayStatus: roleStatus("away", away.matchesPlayed),
    resultsChart: {
      labels: ["Wins", "Draws", "Losses"],
      datasets: [
        {
          label: "Home",
          data: [home.wins, home.draws, home.losses],
          backgroundColor: "#176b70",
        },
        {
          label: "Away",
          data: [away.wins, away.draws, away.losses],
          backgroundColor: "#e76f51",
        },
      ],
    },
  };
}
