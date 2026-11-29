import path from "node:path";
import { existsSync } from "node:fs";
import {
  cleanText,
  CsvDataError,
  normalizeEnum,
  normalizeIdentifier,
  parseCsvFile,
  parseDate,
  parseInteger,
  parseNumber,
  parseTimestamp,
} from "./cleanCsv.js";
import { runInTransaction } from "../db/database.js";
import { createVenueIdentity, normalizePlaceKey } from "../utils/venueIdentity.js";

const MATCH_COLUMNS = [
  "match_id", "status", "kickoff_date", "league_name", "home_team_id", "home_team_name",
  "home_team_code", "away_team_id", "away_team_name", "away_team_code",
];
const FINISHED_COLUMNS = [...MATCH_COLUMNS, "home_score", "away_score", "result"];
const TEAM_COLUMNS = ["team_id", "team_name", "team_code", "country_code"];
const PLAYER_COLUMNS = ["player_id", "player_name", "country_code", "position", "team_id"];
const STANDING_COLUMNS = [
  "league_name", "group_name", "position", "team_name", "team_code", "team_id",
  "played", "won", "drawn", "lost", "goals_for", "goals_against", "goal_difference", "points",
];
const POSITIONS = ["GOALKEEPER", "DEFENDER", "MIDFIELDER", "FORWARD"];
const STAT_CATEGORIES = [
  "key_stats", "goals", "attempts", "distribution", "attacking",
  "defending", "goalkeeping", "disciplinary",
];
const STAT_FIELDS = {
  team: [
    "matches_appearance", "matches_win", "matches_draw", "matches_loss", "goals",
    "goals_scored_with_right", "goals_scored_with_left", "goals_scored_head",
    "goals_scored_other", "goals_scored_inside_penalty_area",
    "goals_scored_outside_penalty_area", "penalty_scored", "attempts",
    "attempts_on_target", "attempts_off_target", "attempts_blocked", "passes_accuracy",
    "passes_attempted", "passes_completed", "ball_possession", "cross_accuracy",
    "cross_attempted", "cross_completed", "free_kick", "attacks", "assists", "corners",
    "offsides", "recovered_ball", "tackles", "clearance_attempted", "saves",
    "goals_conceded", "own_goal_conceded", "saves_on_penalty", "clean_sheet", "punches",
    "fouls_committed", "fouls_suffered", "yellow_cards", "red_cards",
  ],
  player: [
    "minutes_played_official", "matches_appearance", "goals", "assists", "top_speed",
    "distance_covered", "goals_scored_with_right", "goals_scored_with_left",
    "goals_scored_head", "goals_scored_other", "goals_scored_inside_penalty_area",
    "goals_scored_outside_penalty_area", "penalty_scored", "attempts",
    "attempts_on_target", "attempts_off_target", "attempts_blocked", "passes_accuracy",
    "passes_attempted", "passes_completed", "cross_accuracy", "cross_attempted",
    "cross_completed", "free_kick", "corners", "offsides", "recovered_ball", "tackles",
    "clearance_attempted", "saves", "goals_conceded", "saves_on_penalty", "clean_sheet",
    "punches", "fouls_committed", "fouls_suffered", "yellow_cards", "red_cards",
  ],
};

function rowError(fileName, rowNumber, callback) {
  try {
    return callback();
  } catch (error) {
    throw new CsvDataError(`${fileName} row ${rowNumber}: ${error.message}`, { cause: error });
  }
}

function sourceRows(archiveDir, fileName, requiredColumns, idColumn) {
  const source = parseCsvFile(path.join(archiveDir, fileName), { requiredColumns });
  const rows = [];
  const rowNumbers = [];
  const report = { rows: source.length, accepted: 0, skipped: 0, rejected: 0 };
  source.forEach((row, index) => {
    try {
      normalizeIdentifier(row[idColumn], idColumn);
    } catch (error) {
      if (!(error instanceof CsvDataError)) throw error;
      report.skipped += 1;
      if (!report.skippedRows) report.skippedRows = [];
      report.skippedRows.push({ row: index + 2, reason: error.message });
      return;
    }
    rows.push(row);
    rowNumbers.push(index + 2);
    report.accepted += 1;
  });
  return {
    rows,
    rowNumbers,
    report,
  };
}

function categorySourceReport(archiveDir, fileName, idColumn) {
  const filePath = path.join(archiveDir, fileName);
  if (!existsSync(filePath)) {
    return { rows: 0, accepted: 0, skipped: 0, rejected: 0, available: false };
  }
  const rows = parseCsvFile(filePath, { requiredColumns: [idColumn, "source_stat_category"] });
  const seen = new Set();
  const report = { rows: rows.length, accepted: 0, skipped: 0, rejected: 0, available: true };
  rows.forEach((row, index) => {
    try {
      const id = normalizeIdentifier(row[idColumn], idColumn);
      const category = cleanText(row.source_stat_category)?.toLowerCase();
      if (!category || !STAT_CATEGORIES.includes(category)) {
        throw new CsvDataError(`source_stat_category has unsupported value "${row.source_stat_category}".`);
      }
      const key = `${id}|${category}`;
      if (seen.has(key)) {
        throw new CsvDataError(`duplicate ${idColumn} and source_stat_category key.`);
      }
      seen.add(key);
      report.skipped += 1;
    } catch (error) {
      if (!(error instanceof CsvDataError)) throw error;
      report.rejected += 1;
      if (!report.rejectedRows) report.rejectedRows = [];
      report.rejectedRows.push({ row: index + 2, reason: error.message });
    }
  });
  return report;
}

function readMatch(row, fileName, rowNumber, teamIds, source) {
  return rowError(fileName, rowNumber, () => {
    const matchId = normalizeIdentifier(row.match_id, "match_id");
    const status = normalizeEnum(row.status, ["FINISHED", "UPCOMING"], "status");
    const homeTeamId = normalizeIdentifier(row.home_team_id, "home_team_id");
    const awayTeamId = normalizeIdentifier(row.away_team_id, "away_team_id");
    if (!teamIds.has(homeTeamId)) {
      throw new CsvDataError(`home_team_id ${homeTeamId} does not match an imported team.`);
    }
    if (!teamIds.has(awayTeamId)) {
      throw new CsvDataError(`away_team_id ${awayTeamId} does not match an imported team.`);
    }
    if (homeTeamId === awayTeamId) {
      throw new CsvDataError("A team cannot play itself.");
    }

    const homeScore = parseInteger(row.home_score, "home_score");
    const awayScore = parseInteger(row.away_score, "away_score");
    if ((homeScore !== null && homeScore < 0) || (awayScore !== null && awayScore < 0)) {
      throw new CsvDataError("Match scores cannot be negative.");
    }
    const result = normalizeEnum(row.result, ["HOME_WIN", "AWAY_WIN", "DRAW"], "result", {
      required: status === "FINISHED",
    });
    if (status === "FINISHED" && (homeScore === null || awayScore === null)) {
      throw new CsvDataError("Finished matches require both scores.");
    }
    if (status === "UPCOMING" && (homeScore !== null || awayScore !== null || result !== null)) {
      throw new CsvDataError("Upcoming fixtures cannot contain a result.");
    }
    if (status === "FINISHED") {
      const expectedResult = homeScore > awayScore ? "HOME_WIN" : homeScore < awayScore ? "AWAY_WIN" : "DRAW";
      if (result !== expectedResult) throw new CsvDataError("result does not match the final score.");
    }

    const winnerTeamId = row.winner_team_id
      ? normalizeIdentifier(row.winner_team_id, "winner_team_id")
      : null;
    if (winnerTeamId !== null && !teamIds.has(winnerTeamId)) {
      throw new CsvDataError(`winner_team_id ${winnerTeamId} does not match an imported team.`);
    }

    return {
      matchId,
      source,
      status,
      kickoffDate: parseDate(row.kickoff_date, "kickoff_date"),
      kickoffTime: parseTimestamp(row.kickoff_time, "kickoff_time"),
      matchday: parseInteger(row.matchday, "matchday"),
      matchdayName: cleanText(row.matchday_name),
      roundName: cleanText(row.round_name),
      leagueName: cleanText(row.league_name),
      groupName: cleanText(row.group_name),
      homeTeamId,
      awayTeamId,
      homeScore,
      awayScore,
      result,
      winnerTeamId,
      totalGoals: parseInteger(row.total_goals, "total_goals"),
      goalDifference: parseInteger(row.goal_difference, "goal_difference"),
      homePoints: parseInteger(row.home_points, "home_points"),
      awayPoints: parseInteger(row.away_points, "away_points"),
      attendance: parseInteger(row.match_attendance, "match_attendance"),
      venue: createVenueIdentity({
        matchId,
        stadiumName: row.stadium_name,
        city: row.stadium_city,
        countryCode: row.stadium_country_code,
      }),
    };
  });
}

function readUniqueSourceRows({ fileName, rows, rowNumbers, idColumn, converter }) {
  const values = [];
  const ids = new Set();
  rows.forEach((row, index) => {
    const rowNumber = rowNumbers[index];
    const value = rowError(fileName, rowNumber, () => converter(row, rowNumber));
    const id = value[idColumn];
    if (ids.has(id)) {
      throw new CsvDataError(`${fileName} row ${rowNumber}: duplicate ${idColumn} ${id}.`);
    }
    ids.add(id);
    values.push(value);
  });
  return values;
}

function readStatistics(row, fields, fileName, rowNumber) {
  return rowError(fileName, rowNumber, () => Object.fromEntries(
    fields.map((field) => [field, parseNumber(row[field], field)]),
  ));
}

function createVenueLocation(venue, locations) {
  if (!venue) {
    return { latitude: null, longitude: null, precision: "unavailable", source: null };
  }
  const locationKey = normalizePlaceKey(venue.city, venue.countryCode);
  const location = locations[locationKey];
  if (!location) {
    return { latitude: null, longitude: null, precision: "unavailable", source: null };
  }
  if (
    !Number.isFinite(location.latitude) || !Number.isFinite(location.longitude) ||
    location.latitude < -90 || location.latitude > 90 ||
    location.longitude < -180 || location.longitude > 180 ||
    typeof location.source !== "string" || !location.source.trim()
  ) {
    throw new TypeError(`Invalid approximate city coordinates for ${venue.city}, ${venue.countryCode}.`);
  }
  return {
    latitude: location.latitude,
    longitude: location.longitude,
    precision: "approximate_city",
    source: location.source,
  };
}

function prepareSources(archiveDir) {
  const matches = sourceRows(archiveDir, "matches.csv", MATCH_COLUMNS, "match_id");
  const finishedMatches = sourceRows(archiveDir, "finished_matches.csv", FINISHED_COLUMNS, "match_id");
  const standings = sourceRows(archiveDir, "group_standings.csv", STANDING_COLUMNS, "team_id");
  const teams = sourceRows(archiveDir, "teams_summary.csv", TEAM_COLUMNS, "team_id");
  const players = sourceRows(archiveDir, "players_summary.csv", PLAYER_COLUMNS, "player_id");
  const teamCategories = categorySourceReport(archiveDir, "teams_latest.csv", "team_id");
  const playerCategories = categorySourceReport(archiveDir, "players_latest.csv", "player_id");
  return {
    matches,
    finishedMatches,
    standings,
    teams,
    players,
    report: {
      files: {
        "matches.csv": matches.report,
        "finished_matches.csv": finishedMatches.report,
        "group_standings.csv": standings.report,
        "teams_summary.csv": teams.report,
        "players_summary.csv": players.report,
        "teams_latest.csv": teamCategories,
        "players_latest.csv": playerCategories,
      },
    },
  };
}

export function importArchive({ database, archiveDir, locations = {} }) {
  if (!database || typeof database.transaction !== "function") {
    throw new TypeError("An initialized SQLite database is required.");
  }
  if (typeof archiveDir !== "string" || archiveDir.trim() === "") {
    throw new TypeError("An archive directory is required.");
  }

  const sources = prepareSources(archiveDir);
  const report = sources.report;
  const teams = readUniqueSourceRows({
    fileName: "teams_summary.csv",
    rows: sources.teams.rows,
    rowNumbers: sources.teams.rowNumbers,
    idColumn: "teamId",
    converter: (row, rowNumber) => rowError("teams_summary.csv", rowNumber, () => ({
      teamId: normalizeIdentifier(row.team_id, "team_id"),
      teamName: cleanText(row.team_name),
      teamCode: cleanText(row.team_code)?.toUpperCase(),
      countryCode: cleanText(row.country_code)?.toUpperCase() ?? null,
      statistics: readStatistics(row, STAT_FIELDS.team, "teams_summary.csv", rowNumber),
    })),
  });
  const teamIds = new Set(teams.map((team) => team.teamId));
  const players = readUniqueSourceRows({
    fileName: "players_summary.csv",
    rows: sources.players.rows,
    rowNumbers: sources.players.rowNumbers,
    idColumn: "playerId",
    converter: (row, rowNumber) => rowError("players_summary.csv", rowNumber, () => {
      const teamId = normalizeIdentifier(row.team_id, "team_id");
      if (!teamIds.has(teamId)) {
        throw new CsvDataError(`team_id ${teamId} does not match an imported team.`);
      }
      return {
        playerId: normalizeIdentifier(row.player_id, "player_id"),
        playerName: cleanText(row.player_name),
        countryCode: cleanText(row.country_code)?.toUpperCase(),
        position: normalizeEnum(row.position, POSITIONS, "position"),
        teamId,
        statistics: readStatistics(row, STAT_FIELDS.player, "players_summary.csv", rowNumber),
      };
    }),
  });
  const standings = sources.standings.rows.map((row, index) =>
    rowError("group_standings.csv", sources.standings.rowNumbers[index], () => {
      const teamId = normalizeIdentifier(row.team_id, "team_id");
      if (!teamIds.has(teamId)) {
        throw new CsvDataError(`team_id ${teamId} does not match an imported team.`);
      }
      return {
        leagueName: cleanText(row.league_name),
        groupName: cleanText(row.group_name),
        teamId,
        position: parseInteger(row.position, "position", { required: true }),
        played: parseInteger(row.played, "played", { required: true }),
        won: parseInteger(row.won, "won", { required: true }),
        drawn: parseInteger(row.drawn, "drawn", { required: true }),
        lost: parseInteger(row.lost, "lost", { required: true }),
        goalsFor: parseInteger(row.goals_for, "goals_for", { required: true }),
        goalsAgainst: parseInteger(row.goals_against, "goals_against", { required: true }),
        goalDifference: parseInteger(row.goal_difference, "goal_difference", { required: true }),
        points: parseInteger(row.points, "points", { required: true }),
      };
    }),
  );

  const schedule = readUniqueSourceRows({
    fileName: "matches.csv",
    rows: sources.matches.rows,
    rowNumbers: sources.matches.rowNumbers,
    idColumn: "matchId",
    converter: (row, rowNumber) => readMatch(row, "matches.csv", rowNumber, teamIds, "schedule"),
  });
  const finished = readUniqueSourceRows({
    fileName: "finished_matches.csv",
    rows: sources.finishedMatches.rows,
    rowNumbers: sources.finishedMatches.rowNumbers,
    idColumn: "matchId",
    converter: (row, rowNumber) => {
      const match = readMatch(row, "finished_matches.csv", rowNumber, teamIds, "finished");
      if (match.status !== "FINISHED") {
        throw new CsvDataError(`finished_matches.csv row ${rowNumber}: status must be FINISHED.`);
      }
      return match;
    },
  });
  const scheduleById = new Map(schedule.map((match) => [match.matchId, match]));
  for (const match of finished) {
    if (!scheduleById.has(match.matchId)) {
      throw new CsvDataError(`finished_matches.csv contains match_id ${match.matchId} absent from matches.csv.`);
    }
    scheduleById.set(match.matchId, { ...scheduleById.get(match.matchId), ...match });
  }
  const matches = [...scheduleById.values()];
  const venueByKey = new Map();
  for (const match of matches) {
    if (match.venue) venueByKey.set(match.venue.key, match.venue);
  }
  const venues = [...venueByKey.entries()].map(([key, venue]) => ({
    ...venue,
    key,
    location: createVenueLocation(venue, locations),
  }));
  const venueIds = new Map();

  runInTransaction(database, () => {
    database.exec(`
      DELETE FROM player_statistics;
      DELETE FROM players;
      DELETE FROM team_statistics;
      DELETE FROM standings;
      DELETE FROM matches;
      DELETE FROM venues;
      DELETE FROM teams;
    `);

    const insertTeam = database.prepare(
      "INSERT INTO teams (team_id, team_name, team_code, country_code) VALUES (?, ?, ?, ?)",
    );
    const teamStatFields = STAT_FIELDS.team;
    const insertTeamStatistics = database.prepare(
      `INSERT INTO team_statistics (team_id, ${teamStatFields.join(", ")}) VALUES (?, ${teamStatFields.map(() => "?").join(", ")})`,
    );
    for (const team of teams) {
      insertTeam.run(team.teamId, team.teamName, team.teamCode, team.countryCode);
      insertTeamStatistics.run(team.teamId, ...teamStatFields.map((field) => team.statistics[field]));
    }

    const insertPlayer = database.prepare(
      "INSERT INTO players (player_id, player_name, country_code, position, team_id) VALUES (?, ?, ?, ?, ?)",
    );
    const playerStatFields = STAT_FIELDS.player;
    const insertPlayerStatistics = database.prepare(
      `INSERT INTO player_statistics (player_id, ${playerStatFields.join(", ")}) VALUES (?, ${playerStatFields.map(() => "?").join(", ")})`,
    );
    for (const player of players) {
      insertPlayer.run(
        player.playerId,
        player.playerName,
        player.countryCode,
        player.position,
        player.teamId,
      );
      insertPlayerStatistics.run(
        player.playerId,
        ...playerStatFields.map((field) => player.statistics[field]),
      );
    }

    const insertStanding = database.prepare(
      `INSERT INTO standings (
        league_name, group_name, team_id, position, played, won, drawn, lost,
        goals_for, goals_against, goal_difference, points
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const standing of standings) {
      insertStanding.run(
        standing.leagueName, standing.groupName, standing.teamId, standing.position,
        standing.played, standing.won, standing.drawn, standing.lost, standing.goalsFor,
        standing.goalsAgainst, standing.goalDifference, standing.points,
      );
    }

    const insertVenue = database.prepare(
      `INSERT INTO venues (
        stadium_name, stadium_city, stadium_country_code, latitude, longitude,
        location_precision, coordinate_source, venue_key
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const venue of venues) {
      const result = insertVenue.run(
        venue.stadiumName,
        venue.city,
        venue.countryCode,
        venue.location.latitude,
        venue.location.longitude,
        venue.location.precision,
        venue.location.source,
        venue.key,
      );
      venueIds.set(venue.key, Number(result.lastInsertRowid));
    }

    const insertMatch = database.prepare(
      `INSERT INTO matches (
        match_id, status, kickoff_date, kickoff_time, matchday, matchday_name, round_name,
        league_name, group_name, home_team_id, away_team_id, home_score, away_score,
        result, winner_team_id, total_goals, goal_difference, home_points, away_points,
        venue_id, match_attendance
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const match of matches) {
      insertMatch.run(
        match.matchId,
        match.status,
        match.kickoffDate,
        match.kickoffTime,
        match.matchday,
        match.matchdayName,
        match.roundName,
        match.leagueName,
        match.groupName,
        match.homeTeamId,
        match.awayTeamId,
        match.homeScore,
        match.awayScore,
        match.result,
        match.winnerTeamId,
        match.totalGoals,
        match.goalDifference,
        match.homePoints,
        match.awayPoints,
        match.venue ? venueIds.get(match.venue.key) : null,
        match.attendance,
      );
    }
  });

  report.overlaps = { finishedMatchesUpserted: finished.length };
  report.summary = {
    teams: teams.length,
    venues: venues.length,
    matches: matches.length,
    completedMatches: matches.filter((match) => match.status === "FINISHED").length,
    upcomingFixtures: matches.filter((match) => match.status === "UPCOMING").length,
    standings: standings.length,
    players: players.length,
  };
  return report;
}
