import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createApp } from "../../src/app.js";
import { openDatabase } from "../../src/db/database.js";
import { importArchive } from "../../src/ingestion/importArchive.js";
import { writeArchiveFixture } from "../helpers/archiveFixture.js";

async function withApplication(t) {
  const archiveDir = mkdtempSync(path.join(os.tmpdir(), "nations-standings-history-"));
  t.after(() => rmSync(archiveDir, { recursive: true, force: true }));
  writeArchiveFixture(archiveDir);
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

function addThirdTeamAndMatchday(database) {
  database.prepare(`
    INSERT INTO teams (team_id, team_name, team_code, country_code)
    VALUES (3, 'Germany', 'GER', 'GER')
  `).run();
  database.prepare(`
    INSERT INTO standings (
      league_name, group_name, team_id, position, played, won, drawn, lost,
      goals_for, goals_against, goal_difference, points
    ) VALUES ('League A', 'Group A1', 3, 3, 0, 0, 0, 0, 0, 0, 0, 0)
  `).run();
  database.prepare(`
    INSERT INTO matches (
      match_id, status, kickoff_date, matchday, league_name, group_name,
      home_team_id, away_team_id, home_score, away_score, result,
      total_goals, goal_difference, home_points, away_points
    ) VALUES (
      3, 'FINISHED', '2026-10-01', 2, 'League A', 'Group A1',
      2, 3, 0, 0, 'DRAW', 0, 0, 1, 1
    )
  `).run();
}

test("reconstructs cumulative ranks and includes teams with no prior result", async (t) => {
  const { baseUrl, database } = await withApplication(t);
  addThirdTeamAndMatchday(database);

  const response = await fetch(
    `${baseUrl}/standings/history?league=League%20A&group=Group%20A1`,
  );
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.data.positionMethod, "reconstructed");
  assert.deepEqual(result.data.tieBreakers, ["points", "goalDifference", "goalsFor", "teamName"]);
  const byTeam = new Map(result.data.series.map((series) => [series.team.teamName, series.matchdays]));
  assert.deepEqual([...byTeam.keys()].sort(), ["England", "France", "Germany"]);
  assert.equal(byTeam.get("Germany")[0].position, 2);
  assert.equal(byTeam.get("France")[0].position, 3);
  assert.deepEqual(result.data.series.map((series) => series.matchdays.map(({ matchday }) => matchday)), [
    [1, 2],
    [1, 2],
    [1, 2],
  ]);
  assert.equal(byTeam.get("Germany")[0].played, 0);
  assert.equal(byTeam.get("Germany")[1].played, 1);
});

test("validates the group context and returns an empty history for a group without results", async (t) => {
  const { baseUrl, database } = await withApplication(t);
  database.prepare(`
    UPDATE matches
    SET status = 'UPCOMING', home_score = NULL, away_score = NULL, result = NULL,
      winner_team_id = NULL, total_goals = NULL, goal_difference = NULL,
      home_points = NULL, away_points = NULL
    WHERE match_id = 1
  `).run();

  const groupOnly = await fetch(`${baseUrl}/standings/history?group=A1`);
  const groupOnlyResult = await groupOnly.json();
  assert.equal(groupOnly.status, 200);
  assert.equal(groupOnlyResult.data.leagueName, "League A");
  assert.equal(groupOnlyResult.data.groupName, "Group A1");

  const unknownGroup = await fetch(
    `${baseUrl}/standings/history?league=League%20Z&group=Group%20Z`,
  );
  assert.equal(unknownGroup.status, 404);
  const noResults = await fetch(
    `${baseUrl}/standings/history?league=League%20A&group=Group%20A1`,
  );
  const result = await noResults.json();
  assert.equal(noResults.status, 200);
  assert.equal(result.data.series.length, 2);
  assert.deepEqual(result.data.series.map((series) => series.matchdays), [[], []]);
});

test("reports a conflict when a group name resolves to multiple leagues", async (t) => {
  const { baseUrl, database } = await withApplication(t);
  database.prepare(`
    UPDATE standings SET league_name = 'League B'
    WHERE group_name = 'Group A1' AND team_id = 1
  `).run();

  const response = await fetch(`${baseUrl}/standings/history?group=A1`);
  const result = await response.json();
  assert.equal(response.status, 409);
  assert.equal(result.error.code, "AMBIGUOUS_GROUP");
});
