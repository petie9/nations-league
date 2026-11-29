export function listTeamTravelMatches(database, teamId) {
  const rows = database.prepare(`
    SELECT m.match_id, m.kickoff_date, m.kickoff_time,
      v.venue_id, v.stadium_name, v.stadium_city, v.stadium_country_code,
      v.latitude, v.longitude, v.location_precision
    FROM matches m
    LEFT JOIN venues v ON v.venue_id = m.venue_id
    WHERE m.status = 'FINISHED' AND (m.home_team_id = ? OR m.away_team_id = ?)
  `).all(teamId, teamId);
  return rows.map((row) => ({
    matchId: row.match_id,
    kickoffDate: row.kickoff_date,
    kickoffTime: row.kickoff_time,
    venue: row.venue_id === null ? null : {
      venueId: row.venue_id,
      stadiumName: row.stadium_name,
      city: row.stadium_city,
      countryCode: row.stadium_country_code,
      latitude: row.latitude,
      longitude: row.longitude,
      locationPrecision: row.location_precision,
    },
  }));
}
