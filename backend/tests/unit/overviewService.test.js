import assert from "node:assert/strict";
import test from "node:test";
import { openDatabase } from "../../src/db/database.js";
import { importArchive } from "../../src/ingestion/importArchive.js";
import { getOverview, getTeamAttemptsGoals, listStandings } from "../../src/services/overviewService.js";
import { writeArchiveFixture } from "../helpers/archiveFixture.js";
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";

function createFixtureDatabase(t) {
  const archiveDir = mkdtempSync(path.join(os.tmpdir(), "nations-overview-"));
  t.after(() => rmSync(archiveDir, { recursive: true, force: true }));
  writeArchiveFixture(archiveDir);
  const database = openDatabase(":memory:");
  t.after(() => database.close());
  importArchive({ database, archiveDir });
  return database;
}

test("returns only valid team-statistics snapshot points and counts every excluded team", (t) => {
  const database = createFixtureDatabase(t);
  database.exec(`
    DELETE FROM team_statistics;
    INSERT INTO teams (team_id, team_name, team_code) VALUES
      (3, 'Alpha', 'ALP'), (4, 'Beta', 'BET'), (5, 'Invalid', 'INV'),
      (6, 'Negative', 'NEG'), (7, 'Infinite', 'INF');
    INSERT INTO team_statistics (team_id, attempts, goals) VALUES
      (1, 0, 0), (2, 0, 0), (3, 10, 4), (5, 'bad', 1), (6, 1, -1), (7, 1e999, 1);
  `);
  const snapshot = getTeamAttemptsGoals(database);
  assert.deepEqual(snapshot.data, {
    scope: "Current tournament team-statistics snapshot",
    teams: [
      { team: { teamId: 3, teamName: "Alpha", teamCode: "ALP" }, attempts: 10, goals: 4 },
      { team: { teamId: 1, teamName: "England", teamCode: "ENG" }, attempts: 0, goals: 0 },
      { team: { teamId: 2, teamName: "France", teamCode: "FRA" }, attempts: 0, goals: 0 },
    ],
    excludedTeams: 4,
  });
  getOverview(database, { league: "League Z" });
  assert.deepEqual(getTeamAttemptsGoals(database), snapshot);
  database.exec("UPDATE team_statistics SET goals = NULL");
  assert.equal(getTeamAttemptsGoals(database).data.excludedTeams, 7);
  assert.deepEqual(getTeamAttemptsGoals(database).data.teams, []);
});

test("returns an empty snapshot for an empty team population", (t) => {
  const database = openDatabase(":memory:");
  t.after(() => database.close());
  assert.deepEqual(getTeamAttemptsGoals(database).data, {
    scope: "Current tournament team-statistics snapshot", teams: [], excludedTeams: 0,
  });
});

test("separates completed results from scheduled fixtures and calculates totals", (t) => {
  const database = createFixtureDatabase(t);
  const overview = getOverview(database);

  assert.deepEqual(overview.data, {
    completedMatches: 1,
    upcomingFixtures: 1,
    goals: 2,
    homeWins: 1,
    draws: 0,
    awayWins: 0,
    averageGoalsPerMatch: 2,
    attendance: 90000,
    resultsByMatchday: [{ matchday: 1, homeWins: 1, draws: 0, awayWins: 0, unknownResults: 0 }],
    goalsByMatchday: [{
      matchday: 1, goals: 2, homeGoals: 2, awayGoals: 0, scoredMatches: 1, missingScoreMatches: 0,
    }],
    teamGoals: [
      { leagueName: "League A", team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 2 },
      { leagueName: "League A", team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 0 },
    ],
    teamGoalsByMatchday: [
      { matchday: 1, team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 2 },
      { matchday: 1, team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 0 },
    ],
  });

});

test("aggregates known score pairs by filtered matchday and reports missing scores", (t) => {
  const database = createFixtureDatabase(t);
  database.exec(`
    INSERT INTO matches (match_id, status, kickoff_date, matchday, league_name, group_name,
      home_team_id, away_team_id, home_score, away_score)
    VALUES (3, 'FINISHED', '2026-09-25', 2, 'League A', 'Group A1', 1, 2, 0, 0),
      (4, 'FINISHED', '2026-09-25', 2, 'League A', 'Group A1', 1, 2, 2, NULL),
      (5, 'FINISHED', '2026-09-26', 3, 'League A', 'Group A1', 1, 2, NULL, NULL),
      (6, 'FINISHED', '2026-09-27', NULL, 'League A', 'Group A1', 1, 2, 1, 2),
      (7, 'FINISHED', '2026-09-28', 2, 'League B', 'Group B1', 1, 2, 4, 2);
  `);
  const fullTeamGoals = [
    { leagueName: "League A", team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 3 },
    { leagueName: "League A", team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 2 },
    { leagueName: "League B", team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 4 },
    { leagueName: "League B", team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 2 },
  ];
  assert.deepEqual(getOverview(database, { league: "League A", group: "Group A1" }).data.goalsByMatchday, [
    { matchday: 1, goals: 2, homeGoals: 2, awayGoals: 0, scoredMatches: 1, missingScoreMatches: 0 },
    { matchday: 2, goals: 0, homeGoals: 0, awayGoals: 0, scoredMatches: 1, missingScoreMatches: 1 },
    { matchday: 3, goals: null, homeGoals: null, awayGoals: null, scoredMatches: 0, missingScoreMatches: 1 },
    { matchday: null, goals: 3, homeGoals: 1, awayGoals: 2, scoredMatches: 1, missingScoreMatches: 0 },
  ]);
  assert.deepEqual(getOverview(database, { league: "League A", group: "Group A1" }).data.teamGoals, fullTeamGoals);
  assert.deepEqual(getOverview(database, { matchday: 2, dateFrom: "2026-09-28" }).data.goalsByMatchday, [
    { matchday: 2, goals: 6, homeGoals: 4, awayGoals: 2, scoredMatches: 1, missingScoreMatches: 0 },
  ]);
  assert.deepEqual(getOverview(database, { matchday: 2, dateFrom: "2026-09-28" }).data.teamGoals, fullTeamGoals);
  assert.deepEqual(getOverview(database, { league: "League Z" }).data.goalsByMatchday, []);
  assert.deepEqual(getOverview(database, { league: "League Z" }).data.teamGoals, fullTeamGoals);
});

test("aggregates team goals by filtered matchday, including zero and unknown-day rows", (t) => {
  const database = createFixtureDatabase(t);
  database.exec(`
    INSERT INTO matches (match_id, status, kickoff_date, matchday, league_name, group_name,
      home_team_id, away_team_id, home_score, away_score)
    VALUES (3, 'FINISHED', '2026-09-25', 2, 'League A', 'Group A1', 1, 2, 0, 0),
      (4, 'FINISHED', '2026-09-26', 2, 'League A', 'Group A1', 1, 2, 2, 1),
      (5, 'FINISHED', '2026-09-27', NULL, 'League A', 'Group A1', 1, 2, 1, 2),
      (6, 'FINISHED', '2026-09-28', 3, 'League A', 'Group A1', 1, 2, 2, NULL),
      (7, 'FINISHED', '2026-09-29', 2, 'League B', 'Group B1', 1, 2, 4, 2),
      (8, 'UPCOMING', '2026-09-30', 2, 'League A', 'Group A1', 1, 2, NULL, NULL);
  `);
  const rows = getOverview(database, { league: "League A" }).data.teamGoalsByMatchday;
  assert.deepEqual(rows, [
    { matchday: 1, team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 2 },
    { matchday: 1, team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 0 },
    { matchday: 2, team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 2 },
    { matchday: 2, team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 1 },
    { matchday: null, team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 1 },
    { matchday: null, team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 2 },
  ]);
  assert.deepEqual(
    getOverview(database, { league: "League A", matchday: 2, dateFrom: "2026-09-25" })
      .data.teamGoalsByMatchday,
    [
      { matchday: 2, team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 2 },
      { matchday: 2, team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 1 },
    ],
  );
  assert.deepEqual(getOverview(database, { league: "League Z" }).data.teamGoalsByMatchday, []);
});

test("breaks filtered completed matches down by matchday and unknown outcomes", (t) => {
  const database = createFixtureDatabase(t);
  database.exec(`
    INSERT INTO matches (match_id, status, kickoff_date, matchday, league_name, group_name,
      home_team_id, away_team_id, result)
    VALUES (3, 'FINISHED', '2026-09-25', 2, 'League A', 'Group A1', 1, 2, 'DRAW'),
      (4, 'FINISHED', '2026-09-26', NULL, 'League A', 'Group A1', 1, 2, NULL),
      (5, 'FINISHED', '2026-09-27', 2, 'League B', 'Group B1', 1, 2, 'AWAY_WIN');
  `);
  assert.deepEqual(getOverview(database, { league: "League A" }).data.resultsByMatchday, [
    { matchday: 1, homeWins: 1, draws: 0, awayWins: 0, unknownResults: 0 },
    { matchday: 2, homeWins: 0, draws: 1, awayWins: 0, unknownResults: 0 },
    { matchday: null, homeWins: 0, draws: 0, awayWins: 0, unknownResults: 1 },
  ]);
  assert.equal(getOverview(database, { matchday: 2, dateFrom: "2026-09-27" }).data.resultsByMatchday[0].awayWins, 1);
});

test("applies competition and date filters and preserves no-data averages", (t) => {
  const database = createFixtureDatabase(t);
  const empty = getOverview(database, {
    league: "League B",
    dateFrom: "2026-09-24",
    dateTo: "2026-09-24",
  });

  assert.equal(empty.data.completedMatches, 0);
  assert.equal(empty.data.upcomingFixtures, 0);
  assert.equal(empty.data.goals, 0);
  assert.equal(empty.data.averageGoalsPerMatch, null);
  assert.equal(empty.data.attendance, null);
});

test("returns standings ordered by position and applies group filters", (t) => {
  const database = createFixtureDatabase(t);
  const result = listStandings(database, { league: "League A", group: "Group A1" });

  assert.deepEqual(result.data.map((standing) => standing.team.teamCode), ["ENG", "FRA"]);
  assert.equal(listStandings(database, { group: "Group Z9" }).data.length, 0);
});

test("rejects a reversed date range", (t) => {
  const database = createFixtureDatabase(t);
  assert.throws(
    () => getOverview(database, { dateFrom: "2026-10-01", dateTo: "2026-09-01" }),
    /dateFrom must be on or before dateTo/,
  );
});
