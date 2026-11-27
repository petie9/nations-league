function blockLabel(block) {
  const matches = block.matches.map((match) => {
    const venue = match.venue?.stadiumName || "Venue unavailable";
    const place = [match.venue?.city, match.venue?.countryCode].filter(Boolean).join(", ");
    return `${match.kickoffDate}: ${venue}${place ? ` (${place})` : ""} [match ${match.matchId}]`;
  }).join("; ");
  return block.ordered ? matches : `Unordered matches: ${matches}`;
}

export function createTravelModel(journey) {
  const summary = journey.totalKm === null
    ? `${journey.team.teamName}: total distance unavailable; fewer than two ordered, located matches may be available.`
    : `${journey.team.teamName}: ${journey.totalKm.toFixed(1)} km ${journey.completeness === "partial" ? "(partial known-leg total)" : "(complete estimated total)"}.`;
  const maxDistance = Math.max(0, ...journey.legs.map((leg) => leg.distanceKm ?? 0));
  return {
    summary,
    blocks: journey.blocks.map(blockLabel),
    legs: journey.legs.map((leg) => ({
      from: blockLabel(journey.blocks[leg.fromBlock]),
      to: blockLabel(journey.blocks[leg.toBlock]),
      distanceLabel: leg.status === "known" ? `${leg.distanceKm.toFixed(1)} km`
        : leg.reason === "ambiguous_order" ? "Unavailable: match order ambiguous" : "Unavailable: venue location missing",
      percentage: maxDistance && leg.distanceKm !== null ? leg.distanceKm / maxDistance * 100 : 0,
      status: leg.status,
    })),
  };
}
