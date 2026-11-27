const OUTCOME_COLORS = {
  HOME_WIN: "#2a9d8f",
  DRAW: "#8492a0",
  AWAY_WIN: "#dc2626",
};

export function createVenueViewModel(venue) {
  const canShowMarker =
    venue.locationPrecision === "approximate_city" &&
    Number.isFinite(venue.latitude) &&
    venue.latitude >= -90 &&
    venue.latitude <= 90 &&
    Number.isFinite(venue.longitude) &&
    venue.longitude >= -180 &&
    venue.longitude <= 180;

  return {
    canShowMarker,
    locationLabel: canShowMarker ? "Approximate host-city location" : "Location unavailable",
    placeLabel: [venue.city, venue.countryCode].filter(Boolean).join(", ") || "Location unavailable",
  };
}

export function createOutcomeSegments(outcomes = []) {
  return outcomes.flatMap((outcome) => (
    OUTCOME_COLORS[outcome] ? [{ outcome, color: OUTCOME_COLORS[outcome] }] : []
  ));
}

export function createVenueMarkerViewModel(venue = {}) {
  const segments = createOutcomeSegments(
    Array.isArray(venue.homeMatchOutcomes) ? venue.homeMatchOutcomes : [],
  );
  const outcomeCounts = { wins: 0, draws: 0, losses: 0 };
  for (const { outcome } of segments) {
    if (outcome === "HOME_WIN") outcomeCounts.wins += 1;
    else if (outcome === "DRAW") outcomeCounts.draws += 1;
    else if (outcome === "AWAY_WIN") outcomeCounts.losses += 1;
  }

  const groupCodes = [...new Set(
    (Array.isArray(venue.groupCodes) ? venue.groupCodes : [])
      .filter((code) => typeof code === "string")
      .map((code) => code.trim().toUpperCase())
      .filter((code) => /^[A-D]\d+$/.test(code)),
  )].sort((left, right) => left.localeCompare(right, "en", { numeric: true }));
  const groupLabel = groupCodes.length ? groupCodes.join(" · ") : "Group codes unavailable";
  const outcomeSummary = [
    `Home record: ${outcomeCounts.wins} ${outcomeCounts.wins === 1 ? "win" : "wins"}`,
    `${outcomeCounts.draws} ${outcomeCounts.draws === 1 ? "draw" : "draws"}`,
    `${outcomeCounts.losses} ${outcomeCounts.losses === 1 ? "loss" : "losses"}`,
  ].join(", ");
  const segmentSize = segments.length ? 360 / segments.length : 0;
  const separator = segments.length > 1 ? Math.min(2, segmentSize / 5) : 0;
  const ringGradient = segments.length
    ? `conic-gradient(${segments.flatMap(({ color }, index) => {
      const start = index * segmentSize;
      const end = (index + 1) * segmentSize;
      const colorEnd = end - separator;
      return [
        `${color} ${start}deg ${colorEnd}deg`,
        `transparent ${colorEnd}deg ${end}deg`,
      ];
    }).join(", ")})`
    : null;

  return {
    segments,
    groupCodes,
    groupLabel,
    outcomeCounts,
    outcomeSummary,
    ringGradient,
  };
}

export function isVenueHighlightedForTeam(venue, teamId) {
  if (teamId === null || teamId === undefined) return false;
  return Array.isArray(venue.participatingTeamIds)
    && venue.participatingTeamIds.some((participantId) => String(participantId) === String(teamId));
}

export function groupVenuesByLocation(venues) {
  const groups = new Map();
  for (const venue of venues) {
    if (!createVenueViewModel(venue).canShowMarker) continue;
    const key = `${venue.latitude},${venue.longitude}`;
    if (!groups.has(key)) {
      groups.set(key, {
        latitude: venue.latitude,
        longitude: venue.longitude,
        venues: [],
      });
    }
    groups.get(key).venues.push(venue);
  }
  return [...groups.values()];
}

export function selectVenue(venues, venueId) {
  return venues.find((venue) => String(venue.venueId) === String(venueId)) || null;
}

export function getMapTileFailureMessage() {
  return "Map tiles could not be loaded. The venue list below remains available.";
}
