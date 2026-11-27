export function formatImportReport(report) {
  const summary = report.summary;
  const lines = [
    "Archive import completed successfully.",
    `Teams: ${summary.teams}`,
    `Venues: ${summary.venues}`,
    `Matches: ${summary.matches} total (${summary.completedMatches} completed, ${summary.upcomingFixtures} upcoming)`,
    `Standings: ${summary.standings}`,
    `Players: ${summary.players}`,
    `Completed match records merged: ${report.overlaps.finishedMatchesUpserted}`,
    "Source files:",
  ];

  for (const [fileName, counts] of Object.entries(report.files)) {
    if (counts.available === false) {
      lines.push(`  ${fileName}: optional file not found`);
      continue;
    }
    lines.push(
      `  ${fileName}: ${counts.accepted}/${counts.rows} accepted, ${counts.skipped} skipped, ${counts.rejected} rejected`,
    );
  }
  return lines.join("\n");
}
