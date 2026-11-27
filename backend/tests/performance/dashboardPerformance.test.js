import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createApp } from "../../src/app.js";
import { openDatabase } from "../../src/db/database.js";
import { importArchive } from "../../src/ingestion/importArchive.js";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const archiveDir = path.join(projectRoot, "archive");
const locations = JSON.parse(readFileSync(
  path.join(projectRoot, "backend", "src", "data", "venue-locations.json"),
  "utf8",
));

test("dashboard data and common team-result filters meet local response targets", async (t) => {
  const database = openDatabase(":memory:");
  importArchive({ database, archiveDir, locations });
  const server = createApp({ database }).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    database.close();
  });

  const baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;
  const overviewStart = performance.now();
  const overviewResponse = await fetch(`${baseUrl}/overview`);
  const overview = await overviewResponse.json();
  const overviewDuration = performance.now() - overviewStart;
  assert.equal(overviewResponse.status, 200);
  assert.equal(overview.data.completedMatches, 104);
  assert.ok(overviewDuration < 3000, `overview data took ${overviewDuration.toFixed(1)} ms`);

  const teamId = database.prepare(`
    SELECT home_team_id AS team_id FROM matches
    WHERE status = 'FINISHED' ORDER BY match_id LIMIT 1
  `).get().team_id;
  const filterStart = performance.now();
  const filterResponse = await fetch(
    `${baseUrl}/teams/${teamId}/results?league=${encodeURIComponent("League A")}`,
  );
  const filteredResults = await filterResponse.json();
  const filterDuration = performance.now() - filterStart;
  assert.equal(filterResponse.status, 200);
  assert.ok(filteredResults.data.home.matchesPlayed >= 0);
  assert.ok(filterDuration < 1000, `common team filter took ${filterDuration.toFixed(1)} ms`);
});
