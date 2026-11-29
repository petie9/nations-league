import { buildMatchFilter } from "../db/repositories/matchFilters.js";
import { resolveGroup } from "./groupResolver.js";

export function getTeamAttemptsGoals(database) {
  const rows = database.prepare(`
    SELECT t.team_id, t.team_name, t.team_code, s.attempts, s.goals
    FROM teams t LEFT JOIN team_statistics s ON s.team_id = t.team_id
    ORDER BY t.team_name, t.team_id
  `).all();
  const teams = [];
  let excludedTeams = 0;
  for (const row of rows) {
    if (![row.attempts, row.goals].every((value) => typeof value === "number" && Number.isFinite(value) && value >= 0)) {
      excludedTeams++;
      continue;
    }
    teams.push({
      team: { teamId: row.team_id, teamName: row.team_name, teamCode: row.team_code },
      attempts: row.attempts,
      goals: row.goals,
    });
  }
  return { data: { scope: "Current tournament team-statistics snapshot", teams, excludedTeams } };
}

export function getOverview(database, filters = {}) {
  const where = buildMatchFilter(filters);
  const result = database.prepare(`
    SELECT
      SUM(CASE WHEN status = 'FINISHED' THEN 1 ELSE 0 END) AS completed_matches,
      SUM(CASE WHEN status = 'UPCOMING' THEN 1 ELSE 0 END) AS upcoming_fixtures,
      SUM(CASE WHEN status = 'FINISHED' THEN home_score + away_score ELSE 0 END) AS goals,
      SUM(CASE WHEN status = 'FINISHED' AND result = 'HOME_WIN' THEN 1 ELSE 0 END) AS home_wins,
      SUM(CASE WHEN status = 'FINISHED' AND result = 'DRAW' THEN 1 ELSE 0 END) AS draws,
      SUM(CASE WHEN status = 'FINISHED' AND result = 'AWAY_WIN' THEN 1 ELSE 0 END) AS away_wins,
      AVG(CASE WHEN status = 'FINISHED' THEN home_score + away_score END) AS average_goals,
      SUM(CASE WHEN status = 'FINISHED' THEN match_attendance ELSE 0 END) AS attendance,
      SUM(CASE WHEN status = 'FINISHED' AND match_attendance IS NOT NULL THEN 1 ELSE 0 END) AS attendance_matches
    FROM matches m ${where.sql}
  `).get(...where.values);
  const completed = buildMatchFilter({ ...filters, status: "FINISHED" });
  const breakdown = database.prepare(`
    SELECT m.matchday,
      SUM(CASE WHEN m.result = 'HOME_WIN' THEN 1 ELSE 0 END) AS home_wins,
      SUM(CASE WHEN m.result = 'DRAW' THEN 1 ELSE 0 END) AS draws,
      SUM(CASE WHEN m.result = 'AWAY_WIN' THEN 1 ELSE 0 END) AS away_wins,
      SUM(CASE WHEN m.result IS NULL THEN 1 ELSE 0 END) AS unknown_results,
      SUM(CASE WHEN m.home_score IS NOT NULL AND m.away_score IS NOT NULL THEN m.home_score + m.away_score END) AS goals,
      SUM(CASE WHEN m.home_score IS NOT NULL AND m.away_score IS NOT NULL THEN m.home_score END) AS home_goals,
      SUM(CASE WHEN m.home_score IS NOT NULL AND m.away_score IS NOT NULL THEN m.away_score END) AS away_goals,
      SUM(CASE WHEN m.home_score IS NOT NULL AND m.away_score IS NOT NULL THEN 1 ELSE 0 END) AS scored_matches,
      SUM(CASE WHEN m.home_score IS NULL OR m.away_score IS NULL THEN 1 ELSE 0 END) AS missing_score_matches
    FROM matches m ${completed.sql}
    GROUP BY m.matchday
    ORDER BY m.matchday IS NULL, m.matchday
  `).all(...completed.values);
  const allCompleted = buildMatchFilter({ status: "FINISHED" });
  const teamGoalsWhere = `${allCompleted.sql}${allCompleted.sql ? " AND" : " WHERE"} m.home_score IS NOT NULL AND m.away_score IS NOT NULL`;
  const filteredTeamGoalsWhere = `${completed.sql}${completed.sql ? " AND" : " WHERE"} m.home_score IS NOT NULL AND m.away_score IS NOT NULL`;
  const teamGoals = database.prepare(`
    SELECT m.league_name, t.team_id, t.team_name, t.team_code,
      SUM(CASE WHEN m.home_team_id = t.team_id THEN m.home_score ELSE m.away_score END) AS goals
    FROM matches m
    JOIN teams t ON t.team_id = m.home_team_id OR t.team_id = m.away_team_id
    ${teamGoalsWhere}
    GROUP BY m.league_name, t.team_id, t.team_name, t.team_code
    ORDER BY m.league_name, t.team_name, t.team_id
  `).all(...allCompleted.values);
  const teamGoalsByMatchday = database.prepare(`
    SELECT m.matchday, t.team_id, t.team_name, t.team_code,
      SUM(CASE WHEN m.home_team_id = t.team_id THEN m.home_score ELSE m.away_score END) AS goals
    FROM matches m
    JOIN teams t ON t.team_id = m.home_team_id OR t.team_id = m.away_team_id
    ${filteredTeamGoalsWhere}
    GROUP BY m.matchday, t.team_id, t.team_name, t.team_code
    ORDER BY m.matchday IS NULL, m.matchday, t.team_name, t.team_id
  `).all(...completed.values);

  return {
    data: {
      completedMatches: result.completed_matches ?? 0,
      upcomingFixtures: result.upcoming_fixtures ?? 0,
      goals: result.goals ?? 0,
      homeWins: result.home_wins ?? 0,
      draws: result.draws ?? 0,
      awayWins: result.away_wins ?? 0,
      averageGoalsPerMatch: result.average_goals === null ? null : Number(result.average_goals),
      attendance: result.attendance_matches ? result.attendance : null,
      resultsByMatchday: breakdown.map((row) => ({
        matchday: row.matchday,
        homeWins: row.home_wins,
        draws: row.draws,
        awayWins: row.away_wins,
        unknownResults: row.unknown_results,
      })),
      goalsByMatchday: breakdown.map((row) => ({
        matchday: row.matchday,
        goals: row.goals,
        homeGoals: row.home_goals,
        awayGoals: row.away_goals,
        scoredMatches: row.scored_matches,
        missingScoreMatches: row.missing_score_matches,
      })),
      teamGoals: teamGoals.map((row) => ({
        leagueName: row.league_name,
        team: { teamId: row.team_id, teamName: row.team_name, teamCode: row.team_code },
        goals: row.goals,
      })),
      teamGoalsByMatchday: teamGoalsByMatchday.map((row) => ({
        matchday: row.matchday,
        team: { teamId: row.team_id, teamName: row.team_name, teamCode: row.team_code },
        goals: row.goals,
      })),
    },
  };
}

export function listStandings(database, filters = {}) {
  const clauses = [];
  const values = [];
  if (filters.group) {
    const group = resolveGroup(database, filters.group, filters.league);
    if (!group) return { data: [] };
    clauses.push("s.league_name = ?", "s.group_name = ?");
    values.push(group.league_name, group.group_name);
  } else if (filters.league) {
    clauses.push("s.league_name = ?");
    values.push(filters.league);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = database.prepare(`
    SELECT
      s.league_name, s.group_name, s.position, s.played, s.won, s.drawn, s.lost,
      s.goals_for, s.goals_against, s.goal_difference, s.points,
      t.team_id, t.team_name, t.team_code
    FROM standings s
    JOIN teams t ON t.team_id = s.team_id
    ${where}
    ORDER BY s.league_name, s.group_name, s.position, t.team_name
  `).all(...values);

  return {
    data: rows.map((row) => ({
      leagueName: row.league_name,
      groupName: row.group_name,
      position: row.position,
      team: { teamId: row.team_id, teamName: row.team_name, teamCode: row.team_code },
      played: row.played,
      won: row.won,
      drawn: row.drawn,
      lost: row.lost,
      goalsFor: row.goals_for,
      goalsAgainst: row.goals_against,
      goalDifference: row.goal_difference,
      points: row.points,
    })),
  };
}
