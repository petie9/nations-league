import { ApiError } from "../api/middleware/apiError.js";
import { buildMatchFilter } from "../db/repositories/matchFilters.js";

function calculateMetrics(database, teamId, role, filters) {
  const common = buildMatchFilter(filters);
  const filterSql = common.sql ? ` AND ${common.sql.slice("WHERE ".length)}` : "";
  const row = database.prepare(`
    SELECT
      COUNT(*) AS played,
      SUM(CASE WHEN ${role}_score > ${role === "home" ? "away" : "home"}_score THEN 1 ELSE 0 END) AS wins,
      SUM(CASE WHEN home_score = away_score THEN 1 ELSE 0 END) AS draws,
      SUM(CASE WHEN ${role}_score < ${role === "home" ? "away" : "home"}_score THEN 1 ELSE 0 END) AS losses
    FROM matches m
    WHERE m.status = 'FINISHED' AND m.${role}_team_id = ?${filterSql}
  `).get(teamId, ...common.values);

  return {
    matchesPlayed: row.played,
    wins: row.wins ?? 0,
    draws: row.draws ?? 0,
    losses: row.losses ?? 0,
  };
}

export function listTeams(database) {
  const rows = database.prepare(`
    SELECT team_id, team_name, team_code, country_code
    FROM teams
    ORDER BY team_name COLLATE NOCASE, team_id
  `).all();
  return {
    data: rows.map((row) => ({
      teamId: row.team_id,
      teamName: row.team_name,
      teamCode: row.team_code,
      countryCode: row.country_code,
    })),
  };
}

export function getTeamHomeAway(database, teamId, filters = {}) {
  const team = database.prepare(
    "SELECT team_id, team_name, team_code FROM teams WHERE team_id = ?",
  ).get(teamId);
  if (!team) {
    throw new ApiError(404, "NOT_FOUND", `Team ${teamId} was not found.`);
  }
  const teamData = {
    teamId: team.team_id,
    teamName: team.team_name,
    teamCode: team.team_code,
  };
  return {
    team: teamData,
    home: calculateMetrics(database, teamId, "home", filters),
    away: calculateMetrics(database, teamId, "away", filters),
  };
}
