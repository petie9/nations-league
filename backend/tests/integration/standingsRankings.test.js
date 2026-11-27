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
  const archiveDir = mkdtempSync(path.join(os.tmpdir(), "nations-standings-rankings-"));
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

test("returns latest reconstructed rankings for every group and excludes incomplete fixtures", async (t) => {
  const { baseUrl, database } = await withApplication(t);
  database.prepare(`
    INSERT INTO matches (
      match_id, status, kickoff_date, matchday, league_name, group_name,
      home_team_id, away_team_id, home_score, away_score
    ) VALUES (
      3, 'FINISHED', '2026-10-01', 2, 'League A', 'Group A1',
      1, 2, NULL, NULL
    )
  `).run();

  const response = await fetch(`${baseUrl}/standings/rankings`);
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.data.positionMethod, "reconstructed");
  assert.deepEqual(result.data.tieBreakers, ["points", "goalDifference", "goalsFor", "teamName"]);
  assert.equal(result.data.groups.length, 1);
  const group = result.data.groups[0];
  assert.equal(group.leagueName, "League A");
  assert.equal(group.groupName, "Group A1");
  assert.equal(group.latestMatchday, 1);
  assert.deepEqual(group.teams.map(({ teamName, position }) => [teamName, position]), [
    ["England", 1],
    ["France", 2],
  ]);
});

test("returns explicit unavailable ranks when a group has no completed matchday", async (t) => {
  const { baseUrl, database } = await withApplication(t);
  database.prepare(`
    UPDATE matches
    SET status = 'UPCOMING', home_score = NULL, away_score = NULL, result = NULL
    WHERE match_id = 1
  `).run();

  const response = await fetch(`${baseUrl}/standings/rankings`);
  const result = await response.json();

  assert.equal(response.status, 200);
  const group = result.data.groups.find(({ groupName }) => groupName === "Group A1");
  assert.ok(group);
  assert.equal(group.latestMatchday, null);
  for (const team of group.teams) {
    assert.equal(team.position, null);
    assert.equal(team.played, null);
    assert.equal(team.points, null);
    assert.equal(team.goalDifference, null);
    assert.equal(team.goalsFor, null);
  }
});
