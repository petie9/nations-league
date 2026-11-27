import { buildMatchFilter } from "./matchFilters.js";

const MATCH_SELECT = `
  SELECT
    m.match_id, m.status, m.kickoff_date, m.kickoff_time, m.matchday, m.round_name,
    m.league_name, m.group_name, m.home_score, m.away_score, m.result,
    m.match_attendance, h.team_id AS home_team_id, h.team_name AS home_team_name,
    h.team_code AS home_team_code, a.team_id AS away_team_id,
    a.team_name AS away_team_name, a.team_code AS away_team_code,
    v.venue_id, v.stadium_name, v.stadium_city, v.stadium_country_code,
    v.latitude, v.longitude, v.location_precision, v.coordinate_source
  FROM matches m
  JOIN teams h ON h.team_id = m.home_team_id
  JOIN teams a ON a.team_id = m.away_team_id
  LEFT JOIN venues v ON v.venue_id = m.venue_id
`;

export function serializeMatch(row) {
  return {
    matchId: row.match_id,
    status: row.status,
    kickoffDate: row.kickoff_date,
    kickoffTime: row.kickoff_time,
    matchday: row.matchday,
    roundName: row.round_name,
    leagueName: row.league_name,
    groupName: row.group_name,
    homeTeam: {
      teamId: row.home_team_id,
      teamName: row.home_team_name,
      teamCode: row.home_team_code,
    },
    awayTeam: {
      teamId: row.away_team_id,
      teamName: row.away_team_name,
      teamCode: row.away_team_code,
    },
    homeScore: row.home_score,
    awayScore: row.away_score,
    result: row.result,
    venue: row.venue_id === null ? null : {
      venueId: row.venue_id,
      stadiumName: row.stadium_name,
      city: row.stadium_city,
      countryCode: row.stadium_country_code,
      latitude: row.latitude,
      longitude: row.longitude,
      locationPrecision: row.location_precision,
      coordinateSource: row.coordinate_source,
    },
    attendance: row.match_attendance,
  };
}

export function listMatches(database, filters = {}) {
  const { page = 1, pageSize = 50, ...matchFilters } = filters;
  const where = buildMatchFilter(matchFilters);
  const total = database.prepare(`SELECT COUNT(*) AS total FROM matches m ${where.sql}`)
    .get(...where.values).total;
  const rows = database.prepare(`
    ${MATCH_SELECT}
    ${where.sql}
    ORDER BY m.kickoff_date DESC, m.kickoff_time DESC, m.match_id
    LIMIT ? OFFSET ?
  `).all(...where.values, pageSize, (page - 1) * pageSize);

  return {
    data: rows.map(serializeMatch),
    meta: { page, pageSize, total },
  };
}

