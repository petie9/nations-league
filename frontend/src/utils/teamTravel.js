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
    ? `${journey.team.teamName} · total unavailable`
    : `${journey.team.teamName} · ${journey.totalKm.toFixed(1)} km · ${journey.completeness}`;
  const coordinates = (match) => {
    const venue = match.venue;
    return venue?.locationPrecision === "approximate_city" ? [venue.latitude, venue.longitude] : null;
  };
  const stops = journey.blocks.flatMap((block, blockIndex) => block.matches.map((match) => ({
    blockIndex, ordered: block.ordered, matchId: match.matchId, coordinates: coordinates(match),
  })));
  return {
    summary,
    stops,
    blocks: journey.blocks.map(blockLabel),
    legs: journey.legs.map((leg, index) => {
      const from = journey.blocks[leg.fromBlock];
      const to = journey.blocks[leg.toBlock];
      const endpoints = leg.status === "known" ? [coordinates(from.matches[0]), coordinates(to.matches[0])] : null;
      if (endpoints && endpoints.some((point) => !point)) {
        throw new Error("A measurable journey leg is missing its map coordinates.");
      }
      return {
        index, from: blockLabel(from), to: blockLabel(to), coordinates: endpoints,
        zeroDistance: Boolean(endpoints && endpoints[0][0] === endpoints[1][0] && endpoints[0][1] === endpoints[1][1]),
        distanceLabel: leg.status === "known" ? `${leg.distanceKm.toFixed(1)} km`
          : leg.reason === "ambiguous_order" ? "Unavailable: match order ambiguous" : "Unavailable: venue location missing",
        status: leg.status,
      };
    }),
  };
}
