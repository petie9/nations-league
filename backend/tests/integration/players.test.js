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
  const archiveDir = mkdtempSync(path.join(os.tmpdir(), "nations-player-api-"));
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

test("filters consolidated players by country and position and paginates results", async (t) => {
  const { baseUrl } = await withApplication(t);
  const response = await fetch(`${baseUrl}/players?countryCode=ENG&position=FORWARD&pageSize=1`);
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.data.length, 1);
  assert.equal(result.data[0].playerName, "Test Player");
  assert.equal(result.data[0].playerId, 10);
  assert.equal("goals" in result.data[0], false);
  assert.equal("homeAway" in result.data[0], false);
  assert.deepEqual(result.meta, { page: 1, pageSize: 1, total: 1 });

  const emptyResponse = await fetch(`${baseUrl}/players?countryCode=FRA&position=FORWARD`);
  const empty = await emptyResponse.json();
  assert.equal(empty.data.length, 0);

  const secondPageResponse = await fetch(`${baseUrl}/players?page=2&pageSize=1`);
  const secondPage = await secondPageResponse.json();
  assert.equal(secondPage.data.length, 0);
  assert.equal(secondPage.meta.total, 1);
});

test("exposes source-backed player filter options and validates invalid filters", async (t) => {
  const { baseUrl } = await withApplication(t);
  const filtersResponse = await fetch(`${baseUrl}/players/filters`);
  const filters = await filtersResponse.json();
  assert.equal(filtersResponse.status, 200);
  assert.deepEqual(filters.data.positions, ["FORWARD"]);
  assert.deepEqual(filters.data.countryCodes, ["ENG"]);

  const invalidResponse = await fetch(`${baseUrl}/players?position=COACH&pageSize=101`);
  assert.equal(invalidResponse.status, 400);
});

test("searches candidate players and compares raw values with per-metric percentiles", async (t) => {
  const { baseUrl, database } = await withApplication(t);
  database.prepare(`
    INSERT INTO players (player_id, player_name, country_code, position, team_id)
    VALUES (11, 'Second Player', 'FRA', 'GOALKEEPER', 2)
  `).run();
  database.prepare(`
    INSERT INTO player_statistics (
      player_id, goals, assists, attempts, passes_completed, tackles, saves
    ) VALUES (11, 0, 2, 4, 10, 0, 1)
  `).run();

  const searchResponse = await fetch(`${baseUrl}/players?countryCode=FRA&search=Second`);
  const candidates = await searchResponse.json();
  assert.equal(searchResponse.status, 200);
  assert.deepEqual(candidates.data.map((player) => player.playerName), ["Second Player"]);

  const response = await fetch(`${baseUrl}/players/compare?playerAId=10&playerBId=11`);
  const comparison = await response.json();
  assert.equal(response.status, 200);
  const metrics = new Map(comparison.data.metrics.map((metric) => [metric.key, metric]));
  assert.deepEqual(metrics.get("goals").playerA, { rawValue: 1, percentile: 100 });
  assert.deepEqual(metrics.get("goals").playerB, { rawValue: 0, percentile: 0 });
  assert.deepEqual(metrics.get("saves").playerA, { rawValue: null, percentile: null });
  assert.deepEqual(metrics.get("saves").playerB, { rawValue: 1, percentile: 50 });
});

test("validates distinct comparison IDs and reports unknown players", async (t) => {
  const { baseUrl } = await withApplication(t);
  const duplicateResponse = await fetch(`${baseUrl}/players/compare?playerAId=10&playerBId=10`);
  assert.equal(duplicateResponse.status, 400);
  const missingResponse = await fetch(`${baseUrl}/players/compare?playerAId=10&playerBId=999`);
  assert.equal(missingResponse.status, 404);
  const invalidResponse = await fetch(`${baseUrl}/players/compare?playerAId=invalid&playerBId=10`);
  assert.equal(invalidResponse.status, 400);
});

test("does not expose player home-away analytics unsupported by the archive", async (t) => {
  const { baseUrl } = await withApplication(t);
  const response = await fetch(`${baseUrl}/players/10/home-away`);
  assert.equal(response.status, 404);
});
