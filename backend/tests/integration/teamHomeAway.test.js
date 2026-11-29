import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createApp } from "../../src/app.js";
import { openDatabase } from "../../src/db/database.js";
import { importArchive } from "../../src/ingestion/importArchive.js";
import { writeArchiveFixture } from "../helpers/archiveFixture.js";

async function withApplication(t, fixture = {}) {
  const archiveDir = mkdtempSync(path.join(os.tmpdir(), "nations-team-api-"));
  t.after(() => rmSync(archiveDir, { recursive: true, force: true }));
  writeArchiveFixture(archiveDir, fixture);
  const database = openDatabase(":memory:");
  t.after(() => database.close());
  importArchive({ database, archiveDir });
  const server = createApp({ database }).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));
  return { baseUrl: `http://127.0.0.1:${server.address().port}/api/v1`, database };
}

test("serves team lists and home-away W-D-L results with competition filters", async (t) => {
  const { baseUrl } = await withApplication(t);
  const teamsResponse = await fetch(`${baseUrl}/teams`);
  const teams = await teamsResponse.json();
  assert.equal(teamsResponse.status, 200);
  assert.equal(teams.data.length, 2);
  assert.equal(teams.data.find((team) => team.teamCode === "ENG").countryCode, "ENG");

  const comparisonResponse = await fetch(`${baseUrl}/teams/1/results?league=League%20A`);
  const comparison = await comparisonResponse.json();
  assert.equal(comparisonResponse.status, 200);
  assert.equal(comparison.data.team.teamCode, "ENG");
  assert.deepEqual(comparison.data.home, { matchesPlayed: 1, wins: 1, draws: 0, losses: 0 });
  assert.deepEqual(comparison.data.away, { matchesPlayed: 0, wins: 0, draws: 0, losses: 0 });
});

test("filters completed team results by group and matchday without league or date", async (t) => {
  const { baseUrl } = await withApplication(t, {
    additionalFinishedMatches: [{
      match_id: "3", matchday: "2", kickoff_date: "2026-10-10",
      home_team_id: "2", home_team_name: "France", home_team_code: "FRA",
      away_team_id: "1", away_team_name: "England", away_team_code: "ENG",
      home_score: "1", away_score: "1", result: "DRAW", winner_team_id: "",
    }],
  });
  const group = await (await fetch(`${baseUrl}/teams/1/results?group=Group%20A1`)).json();
  assert.deepEqual(group.data.home, { matchesPlayed: 1, wins: 1, draws: 0, losses: 0 });
  assert.deepEqual(group.data.away, { matchesPlayed: 1, wins: 0, draws: 1, losses: 0 });
  const matchday = await (await fetch(`${baseUrl}/teams/1/results?group=Group%20A1&matchday=2`)).json();
  assert.equal(matchday.data.home.matchesPlayed, 0);
  assert.equal(matchday.data.away.draws, 1);
  const other = await (await fetch(`${baseUrl}/teams/1/results?group=Group%20B1`)).json();
  assert.equal(other.data.home.matchesPlayed + other.data.away.matchesPlayed, 0);
});

test("keeps scored unknown results unclassified in filtered and unfiltered API responses", async (t) => {
  const { baseUrl, database } = await withApplication(t);
  const insert = database.prepare(`
    INSERT INTO matches (match_id, status, kickoff_date, league_name, group_name, matchday,
      home_team_id, away_team_id, home_score, away_score, result)
    VALUES (?, 'FINISHED', '2026-10-10', 'League A', 'Group A1', 2, ?, ?, ?, ?, NULL)
  `);
  insert.run(3, 1, 2, 2, 0);
  insert.run(4, 2, 1, 1, 1);
  for (const query of ["", "?league=League%20A&group=Group%20A1&matchday=2"]) {
    const response = await fetch(`${baseUrl}/teams/1/results${query}`);
    assert.equal(response.status, 200);
    const { data } = await response.json();
    assert.deepEqual(data.home, { matchesPlayed: query ? 1 : 2, wins: query ? 0 : 1, draws: 0, losses: 0 });
    assert.deepEqual(data.away, { matchesPlayed: 1, wins: 0, draws: 0, losses: 0 });
  }
});

test("validates team IDs and reports unknown teams", async (t) => {
  const { baseUrl } = await withApplication(t);
  const invalidResponse = await fetch(`${baseUrl}/teams/zero/results`);
  assert.equal(invalidResponse.status, 400);
  const missingResponse = await fetch(`${baseUrl}/teams/999/results`);
  assert.equal(missingResponse.status, 404);
});

test("returns a null country code when the archive has no country code", async (t) => {
  const { baseUrl, database } = await withApplication(t);
  database.prepare("UPDATE teams SET country_code = NULL WHERE team_id = 2").run();

  const response = await fetch(`${baseUrl}/teams`);
  const teams = await response.json();

  assert.equal(response.status, 200);
  assert.equal(teams.data.find((team) => team.teamId === 2).countryCode, null);
});

test("returns distinct completed-match filter pairs for both venue roles", async (t) => {
  const { baseUrl, database } = await withApplication(t);
  const insert = database.prepare(`
    INSERT INTO matches (match_id, status, kickoff_date, league_name, group_name, matchday,
      home_team_id, away_team_id, home_score, away_score, result)
    VALUES (?, ?, '2026-10-10', 'League A', ?, ?, ?, ?, ?, ?, ?)
  `);
  insert.run(3, "FINISHED", "Group A1", 1, 2, 1, 0, 0, "DRAW");
  insert.run(4, "FINISHED", "Group B1", 2, 2, 1, null, null, null);
  insert.run(5, "FINISHED", null, 3, 1, 2, 1, 0, "HOME_WIN");
  insert.run(6, "FINISHED", null, null, 1, 2, 1, 0, "HOME_WIN");
  insert.run(7, "UPCOMING", "Group C1", 9, 1, 2, null, null, null);
  database.prepare("INSERT INTO teams (team_id, team_name, team_code) VALUES (3, 'No matches', 'NON')").run();

  const response = await fetch(`${baseUrl}/teams/1/result-filter-options`);
  assert.equal(response.status, 200);
  const { data } = await response.json();
  assert.equal(data.pairs.length, 4);
  assert.deepEqual(new Set(data.pairs.map((pair) => JSON.stringify(pair))), new Set([
    JSON.stringify({ groupName: "Group A1", matchday: 1 }),
    JSON.stringify({ groupName: "Group B1", matchday: 2 }),
    JSON.stringify({ groupName: null, matchday: 3 }),
    JSON.stringify({ groupName: null, matchday: null }),
  ]));
  assert.deepEqual((await (await fetch(`${baseUrl}/teams/3/result-filter-options`)).json()).data.pairs, []);
  for (const [url, status, code] of [
    ["/teams/zero/result-filter-options", 400, "VALIDATION_ERROR"],
    ["/teams/999/result-filter-options", 404, "NOT_FOUND"],
    ["/teams/1/result-filter-options?group=A", 400, "VALIDATION_ERROR"],
  ]) {
    const result = await fetch(`${baseUrl}${url}`);
    assert.equal(result.status, status);
    assert.equal((await result.json()).error.code, code);
  }
});

test("reports unavailable data for result filter options", async (t) => {
  const server = createApp({ database: null }).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())));
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/v1/teams/1/result-filter-options`);
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error.code, "DATA_UNAVAILABLE");
});
