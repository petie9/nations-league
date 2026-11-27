import { ApiError } from "../api/middleware/apiError.js";
import { resolveGroup } from "./groupResolver.js";

const TIE_BREAKERS = ["points", "goalDifference", "goalsFor", "teamName"];

export function rankTeams(teams) {
  return [...teams]
    .sort((left, right) =>
      right.points - left.points
      || right.goalDifference - left.goalDifference
      || right.goalsFor - left.goalsFor
      || left.teamName.localeCompare(right.teamName, "en", { sensitivity: "base" })
      || left.teamId - right.teamId)
    .map((team, index) => ({ ...team, position: index + 1 }));
}

function createTeamState(team) {
  return {
    teamId: team.team_id,
    teamName: team.team_name,
    teamCode: team.team_code,
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDifference: 0,
    points: 0,
  };
}

export function getStandingsHistory(database, leagueNameOrGroup, requestedGroupName) {
  const requestedLeague = requestedGroupName === undefined ? undefined : leagueNameOrGroup;
  const requestedGroup = requestedGroupName ?? leagueNameOrGroup;
  const group = resolveGroup(database, requestedGroup, requestedLeague);
  if (!group) {
    throw new ApiError(404, "NOT_FOUND", `No group was found for "${requestedGroup}".`);
  }
  const { league_name: leagueName, group_name: groupName } = group;

  const teams = database.prepare(`
    SELECT t.team_id, t.team_name, t.team_code
    FROM teams t
    WHERE t.team_id IN (
      SELECT s.team_id
      FROM standings s
      WHERE s.league_name = ? AND s.group_name = ?
      UNION
      SELECT m.home_team_id
      FROM matches m
      WHERE m.league_name = ? AND m.group_name = ?
      UNION
      SELECT m.away_team_id
      FROM matches m
      WHERE m.league_name = ? AND m.group_name = ?
    )
    ORDER BY t.team_name COLLATE NOCASE, t.team_id
  `).all(leagueName, groupName, leagueName, groupName, leagueName, groupName);

  if (teams.length === 0) {
    throw new ApiError(404, "NOT_FOUND", "No teams were found for this league and group.");
  }

  const completedMatches = database.prepare(`
    SELECT matchday, home_team_id, away_team_id, home_score, away_score
    FROM matches
    WHERE league_name = ? AND group_name = ? AND status = 'FINISHED'
      AND matchday IS NOT NULL AND home_score IS NOT NULL AND away_score IS NOT NULL
    ORDER BY matchday, kickoff_date, match_id
  `).all(leagueName, groupName);

  const matchdays = [...new Set(completedMatches.map((match) => match.matchday))];
  const states = new Map(teams.map((team) => [team.team_id, createTeamState(team)]));
  const seriesByTeam = new Map(teams.map((team) => [team.team_id, []]));
  const matchesByDay = new Map(matchdays.map((matchday) => [matchday, []]));
  for (const match of completedMatches) {
    matchesByDay.get(match.matchday).push(match);
  }

  for (const matchday of matchdays) {
    for (const match of matchesByDay.get(matchday)) {
      const home = states.get(match.home_team_id);
      const away = states.get(match.away_team_id);
      if (!home || !away) continue;

      home.played += 1;
      away.played += 1;
      home.goalsFor += match.home_score;
      home.goalsAgainst += match.away_score;
      away.goalsFor += match.away_score;
      away.goalsAgainst += match.home_score;
      if (match.home_score > match.away_score) {
        home.wins += 1;
        home.points += 3;
        away.losses += 1;
      } else if (match.home_score < match.away_score) {
        away.wins += 1;
        away.points += 3;
        home.losses += 1;
      } else {
        home.draws += 1;
        away.draws += 1;
        home.points += 1;
        away.points += 1;
      }
      home.goalDifference = home.goalsFor - home.goalsAgainst;
      away.goalDifference = away.goalsFor - away.goalsAgainst;
    }

    for (const ranked of rankTeams([...states.values()])) {
      seriesByTeam.get(ranked.teamId).push({
        matchday,
        position: ranked.position,
        played: ranked.played,
        points: ranked.points,
        goalDifference: ranked.goalDifference,
        goalsFor: ranked.goalsFor,
      });
    }
  }

  return {
    data: {
      leagueName,
      groupName,
      positionMethod: "reconstructed",
      tieBreakers: TIE_BREAKERS,
      matchdays,
      series: teams.map((team) => ({
        team: {
          teamId: team.team_id,
          teamName: team.team_name,
          teamCode: team.team_code,
        },
        matchdays: seriesByTeam.get(team.team_id),
      })),
    },
  };
}

export function getStandingsRankings(database) {
  const groups = database.prepare(`
    SELECT league_name, group_name FROM standings
    UNION
    SELECT league_name, group_name FROM matches WHERE group_name IS NOT NULL
    ORDER BY league_name COLLATE NOCASE, group_name COLLATE NOCASE
  `).all();

  return {
    data: {
      positionMethod: "reconstructed",
      tieBreakers: TIE_BREAKERS,
      groups: groups.map(({ league_name: leagueName, group_name: groupName }) => {
        const history = getStandingsHistory(database, leagueName, groupName).data;
        const latestMatchday = history.matchdays.at(-1) ?? null;
        return {
          leagueName: history.leagueName,
          groupName: history.groupName,
          latestMatchday,
          teams: history.series.map(({ team, matchdays }) => {
            const latest = matchdays.at(-1);
            return {
              ...team,
              position: latest?.position ?? null,
              played: latest?.played ?? null,
              points: latest?.points ?? null,
              goalDifference: latest?.goalDifference ?? null,
              goalsFor: latest?.goalsFor ?? null,
            };
          }),
        };
      }),
    },
  };
}
