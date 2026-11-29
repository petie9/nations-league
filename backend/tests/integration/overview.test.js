import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createApp } from "../../src/app.js";
import { openDatabase } from "../../src/db/database.js";
import { importArchive } from "../../src/ingestion/importArchive.js";
import { writeArchiveFixture } from "../helpers/archiveFixture.js";

async function withApplication(t, prepare = () => {}) {
  const archiveDir = mkdtempSync(path.join(os.tmpdir(), "nations-api-"));
  t.after(() => rmSync(archiveDir, { recursive: true, force: true }));
  writeArchiveFixture(archiveDir);
  const database = openDatabase(":memory:");
  t.after(() => database.close());
  importArchive({ database, archiveDir });
  prepare(database);

  const server = createApp({ database }).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));
  return `http://127.0.0.1:${server.address().port}/api/v1`;
}

test("serves the unfiltered attempts/goals snapshot and rejects query parameters", async (t) => {
  const baseUrl = await withApplication(t, (database) => database.exec(`
    DELETE FROM team_statistics;
    INSERT INTO team_statistics (team_id, attempts, goals) VALUES (1, 0, 0), (2, 12, 3);
    INSERT INTO teams (team_id, team_name, team_code) VALUES (3, 'Missing', 'MIS');
  `));
  const response = await fetch(`${baseUrl}/overview/team-attempts-goals`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { data: {
    scope: "Current tournament team-statistics snapshot",
    teams: [
      { team: { teamId: 1, teamName: "England", teamCode: "ENG" }, attempts: 0, goals: 0 },
      { team: { teamId: 2, teamName: "France", teamCode: "FRA" }, attempts: 12, goals: 3 },
    ],
    excludedTeams: 1,
  } });
  const invalid = await fetch(`${baseUrl}/overview/team-attempts-goals?matchday=1`);
  assert.equal(invalid.status, 400);
  assert.equal((await invalid.json()).error.code, "VALIDATION_ERROR");
});

test("reports an unavailable snapshot database", async (t) => {
  const server = createApp().listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())));
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/v1/overview/team-attempts-goals`);
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error.code, "DATA_UNAVAILABLE");
});

test("returns an empty snapshot with the actual exclusion count", async (t) => {
  const baseUrl = await withApplication(t, (database) => database.exec("DELETE FROM team_statistics"));
  const response = await fetch(`${baseUrl}/overview/team-attempts-goals`);
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).data, {
    scope: "Current tournament team-statistics snapshot", teams: [], excludedTeams: 2,
  });
});

test("serves filtered overview and standings with the OpenAPI response shapes", async (t) => {
  const baseUrl = await withApplication(t);
  const overviewResponse = await fetch(
    `${baseUrl}/overview?league=League%20A&dateFrom=2026-09-24&dateTo=2026-09-24`,
  );
  const overview = await overviewResponse.json();
  assert.equal(overviewResponse.status, 200);
  assert.equal(overview.data.completedMatches, 1);
  assert.equal(overview.data.upcomingFixtures, 0);
  assert.deepEqual(overview.data.resultsByMatchday, [
    { matchday: 1, homeWins: 1, draws: 0, awayWins: 0, unknownResults: 0 },
  ]);
  assert.deepEqual(overview.data.goalsByMatchday, [
    { matchday: 1, goals: 2, homeGoals: 2, awayGoals: 0, scoredMatches: 1, missingScoreMatches: 0 },
  ]);
  assert.deepEqual(overview.data.teamGoals, [
    { leagueName: "League A", team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 2 },
    { leagueName: "League A", team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 0 },
  ]);

  const standingsResponse = await fetch(`${baseUrl}/standings?league=League%20A&group=Group%20A1`);
  const standings = await standingsResponse.json();
  assert.equal(standingsResponse.status, 200);
  assert.equal(standings.data.length, 2);
  assert.equal(standings.data[0].team.teamName, "England");
});

test("keeps all-team goal totals unfiltered while filtering other Overview data", async (t) => {
  const baseUrl = await withApplication(t, (database) => database.exec(`
    INSERT INTO matches (match_id, status, kickoff_date, matchday, league_name, group_name,
      home_team_id, away_team_id, home_score, away_score, result)
    VALUES (3, 'FINISHED', '2026-09-25', 2, 'League B', 'Group B1', 1, 2, 4, 1, 'HOME_WIN'),
      (4, 'FINISHED', '2026-09-26', 2, 'League B', 'Group B1', 1, 2, 5, NULL, 'HOME_WIN'),
      (5, 'UPCOMING', '2026-09-27', 2, 'League B', 'Group B1', 1, 2, NULL, NULL, NULL);
  `));
  const response = await fetch(
    `${baseUrl}/overview?league=League%20A&group=Group%20A1&matchday=1&dateFrom=2026-09-24&dateTo=2026-09-24`,
  );
  const { data } = await response.json();

  assert.equal(response.status, 200);
  assert.equal(data.completedMatches, 1);
  assert.deepEqual(data.goalsByMatchday, [
    { matchday: 1, goals: 2, homeGoals: 2, awayGoals: 0, scoredMatches: 1, missingScoreMatches: 0 },
  ]);
  assert.deepEqual(data.teamGoals, [
    { leagueName: "League A", team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 2 },
    { leagueName: "League A", team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 0 },
    { leagueName: "League B", team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 4 },
    { leagueName: "League B", team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 1 },
  ]);
  assert.deepEqual(data.teamGoalsByMatchday, [
    { matchday: 1, team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 2 },
    { matchday: 1, team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 0 },
  ]);
});

test("returns unknown matchday and result buckets without counting upcoming matches", async (t) => {
  const baseUrl = await withApplication(t, (database) => database.exec(`
    INSERT INTO matches (match_id, status, kickoff_date, matchday, league_name, home_team_id, away_team_id, result)
    VALUES (3, 'FINISHED', '2026-09-25', NULL, 'League A', 1, 2, NULL);
  `));
  const { data } = await (await fetch(`${baseUrl}/overview?league=League%20A`)).json();
  assert.equal(data.completedMatches, 2);
  assert.deepEqual(data.resultsByMatchday, [
    { matchday: 1, homeWins: 1, draws: 0, awayWins: 0, unknownResults: 0 },
    { matchday: null, homeWins: 0, draws: 0, awayWins: 0, unknownResults: 1 },
  ]);
  assert.deepEqual(data.goalsByMatchday, [
    { matchday: 1, goals: 2, homeGoals: 2, awayGoals: 0, scoredMatches: 1, missingScoreMatches: 0 },
    { matchday: null, goals: null, homeGoals: null, awayGoals: null, scoredMatches: 0, missingScoreMatches: 1 },
  ]);
  assert.deepEqual(data.teamGoals, [
    { leagueName: "League A", team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 2 },
    { leagueName: "League A", team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 0 },
  ]);
});

test("returns filtered team matchday goals with zero totals and unknown matchdays", async (t) => {
  const baseUrl = await withApplication(t, (database) => database.exec(`
    INSERT INTO matches (match_id, status, kickoff_date, matchday, league_name, group_name,
      home_team_id, away_team_id, home_score, away_score)
    VALUES (3, 'FINISHED', '2026-09-25', 2, 'League A', 'Group A1', 1, 2, 0, 0),
      (4, 'FINISHED', '2026-09-26', NULL, 'League A', 'Group A1', 1, 2, 1, 2),
      (5, 'FINISHED', '2026-09-27', 3, 'League A', 'Group A1', 1, 2, 2, NULL),
      (6, 'FINISHED', '2026-09-28', 2, 'League B', 'Group B1', 1, 2, 4, 2),
    (7, 'UPCOMING', '2026-09-29', 2, 'League A', 'Group A1', 1, 2, NULL, NULL);
  `));
  const { data } = await (await fetch(`${baseUrl}/overview?league=League%20A`)).json();
  assert.deepEqual(data.teamGoalsByMatchday, [
    { matchday: 1, team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 2 },
    { matchday: 1, team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 0 },
    { matchday: 2, team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 0 },
    { matchday: 2, team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 0 },
    { matchday: null, team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 1 },
    { matchday: null, team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 2 },
  ]);
  const filtered = await (await fetch(`${baseUrl}/overview?league=League%20A&matchday=2`)).json();
  assert.deepEqual(filtered.data.teamGoalsByMatchday, [
    { matchday: 2, team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 0 },
    { matchday: 2, team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 0 },
  ]);
  const empty = await (await fetch(`${baseUrl}/overview?league=League%20Z`)).json();
  assert.deepEqual(empty.data.teamGoalsByMatchday, []);
});

test("filters team matchday goals by league and group and excludes incomplete scores", async (t) => {
  const baseUrl = await withApplication(t, (database) => database.exec(`
    INSERT INTO matches (match_id, status, kickoff_date, matchday, league_name, group_name,
      home_team_id, away_team_id, home_score, away_score)
    VALUES (3, 'FINISHED', '2026-10-01', 2, 'League A', 'Group A1', 1, 2, 0, 0),
      (4, 'FINISHED', '2026-10-02', 2, 'League A', 'Group A2', 1, 2, 3, 1),
      (5, 'FINISHED', '2026-10-03', 3, 'League A', 'Group A1', 1, 2, 1, NULL);
  `));
  const response = await fetch(
    `${baseUrl}/overview?league=League%20A&group=Group%20A1&matchday=2`,
  );
  const { data } = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(data.teamGoalsByMatchday, [
    { matchday: 2, team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 0 },
    { matchday: 2, team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 0 },
  ]);
});

test("lists standings by group code or canonical group name without a league filter", async (t) => {
  const baseUrl = await withApplication(t);
  for (const group of ["A1", "Group%20A1"]) {
    const response = await fetch(`${baseUrl}/standings?group=${group}`);
    const result = await response.json();

    assert.equal(response.status, 200);
    assert.equal(result.data.length, 2);
    assert.deepEqual([...new Set(result.data.map((row) => row.leagueName))], ["League A"]);
    assert.deepEqual([...new Set(result.data.map((row) => row.groupName))], ["Group A1"]);
  }
});

test("returns no standings for an unmatched group identifier", async (t) => {
  const baseUrl = await withApplication(t);
  const response = await fetch(`${baseUrl}/standings?group=Z9`);
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(result.data, []);
});

test("returns a validation error for invalid filters and an empty overview for no matches", async (t) => {
  const baseUrl = await withApplication(t);
  const invalidResponse = await fetch(`${baseUrl}/overview?matchday=not-a-number`);
  const invalid = await invalidResponse.json();
  assert.equal(invalidResponse.status, 400);
  assert.equal(invalid.error.code, "VALIDATION_ERROR");

  const emptyResponse = await fetch(`${baseUrl}/overview?league=League%20Z`);
  const empty = await emptyResponse.json();
  assert.equal(emptyResponse.status, 200);
  assert.equal(empty.data.completedMatches, 0);
  assert.equal(empty.data.averageGoalsPerMatch, null);
  assert.deepEqual(empty.data.resultsByMatchday, []);
  assert.deepEqual(empty.data.goalsByMatchday, []);
});
