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
  const archiveDir = mkdtempSync(path.join(os.tmpdir(), "nations-team-api-"));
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
