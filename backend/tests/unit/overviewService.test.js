import assert from "node:assert/strict";
import test from "node:test";
import { openDatabase } from "../../src/db/database.js";
import { importArchive } from "../../src/ingestion/importArchive.js";
import { getOverview, listStandings } from "../../src/services/overviewService.js";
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
  });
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
