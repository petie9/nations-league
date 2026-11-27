import { ApiError } from "../api/middleware/apiError.js";
import { listMatches } from "../db/repositories/matchRepository.js";

function getGroupCode(groupName) {
  if (typeof groupName !== "string") return null;
  const match = groupName.trim().match(/^(?:group\s+)?([A-D]\d+)$/i);
  return match ? match[1].toUpperCase() : null;
}

function serializeVenue(row) {
  return {
    venueId: row.venue_id,
    stadiumName: row.stadium_name,
    city: row.stadium_city,
    countryCode: row.stadium_country_code,
    latitude: row.latitude,
    longitude: row.longitude,
    locationPrecision: row.location_precision,
    coordinateSource: row.coordinate_source,
  };
}

export function listVenues(database) {
  const rows = database.prepare(`
    SELECT v.*
    FROM venues v
    WHERE EXISTS (
      SELECT 1 FROM matches m
      WHERE m.venue_id = v.venue_id AND m.status = 'FINISHED'
    )
    ORDER BY v.stadium_country_code, v.stadium_city, v.stadium_name
  `).all();
  const outcomeRows = database.prepare(`
    SELECT venue_id, home_score, away_score, home_team_id, away_team_id
    FROM matches
    WHERE venue_id IS NOT NULL AND status = 'FINISHED'
      AND home_score IS NOT NULL AND away_score IS NOT NULL
    ORDER BY kickoff_date, kickoff_time, match_id
  `).all();
  const groupRows = database.prepare(`
    SELECT venue_id, group_name
    FROM matches
    WHERE venue_id IS NOT NULL AND status = 'FINISHED' AND group_name IS NOT NULL
  `).all();
  const outcomesByVenue = new Map();
  const participantsByVenue = new Map();
  const groupCodesByVenue = new Map();
  for (const match of outcomeRows) {
    if (!outcomesByVenue.has(match.venue_id)) outcomesByVenue.set(match.venue_id, []);
    if (!participantsByVenue.has(match.venue_id)) participantsByVenue.set(match.venue_id, new Set());
    const outcome = match.home_score > match.away_score
      ? "HOME_WIN"
      : match.home_score < match.away_score
        ? "AWAY_WIN"
        : "DRAW";
    outcomesByVenue.get(match.venue_id).push(outcome);
    participantsByVenue.get(match.venue_id).add(match.home_team_id);
    participantsByVenue.get(match.venue_id).add(match.away_team_id);
  }
  for (const match of groupRows) {
    const groupCode = getGroupCode(match.group_name);
    if (!groupCode) continue;
    if (!groupCodesByVenue.has(match.venue_id)) groupCodesByVenue.set(match.venue_id, new Set());
    groupCodesByVenue.get(match.venue_id).add(groupCode);
  }

  return {
    data: rows.map((row) => ({
      ...serializeVenue(row),
      homeMatchOutcomes: outcomesByVenue.get(row.venue_id) || [],
      groupCodes: [...(groupCodesByVenue.get(row.venue_id) || [])]
        .sort((left, right) => left.localeCompare(right, "en", { numeric: true })),
      participatingTeamIds: [...(participantsByVenue.get(row.venue_id) || [])]
        .sort((left, right) => left - right),
    })),
  };
}

export function listVenueMatches(database, venueId, pagination = {}) {
  const venue = database.prepare("SELECT venue_id FROM venues WHERE venue_id = ?").get(venueId);
  if (!venue) {
    throw new ApiError(404, "NOT_FOUND", `Venue ${venueId} was not found.`);
  }
  return listMatches(database, { ...pagination, status: "FINISHED", venueId });
}
