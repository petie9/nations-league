import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { openDatabase } from "../../src/db/database.js";
import { importArchive } from "../../src/ingestion/importArchive.js";
import { getTeamHomeAway } from "../../src/services/teamHomeAwayService.js";
import { writeArchiveFixture } from "../helpers/archiveFixture.js";

function createFixtureDatabase(t) {
  const archiveDir = mkdtempSync(path.join(os.tmpdir(), "nations-team-"));
  t.after(() => rmSync(archiveDir, { recursive: true, force: true }));
  writeArchiveFixture(archiveDir);
  const database = openDatabase(":memory:");
  t.after(() => database.close());
  importArchive({ database, archiveDir });
  return database;
}

test("returns only completed home and away win-draw-loss counts", (t) => {
  const database = createFixtureDatabase(t);
  const england = getTeamHomeAway(database, 1);
  const france = getTeamHomeAway(database, 2);

  assert.deepEqual(england.home, { matchesPlayed: 1, wins: 1, draws: 0, losses: 0 });
  assert.deepEqual(england.away, { matchesPlayed: 0, wins: 0, draws: 0, losses: 0 });
  assert.deepEqual(france.away, { matchesPlayed: 1, wins: 0, draws: 0, losses: 1 });
});

test("applies competition filters and rejects unknown teams", (t) => {
  const database = createFixtureDatabase(t);
  const comparison = getTeamHomeAway(database, 1, { league: "League B" });

  assert.deepEqual(comparison.home, { matchesPlayed: 0, wins: 0, draws: 0, losses: 0 });
  assert.throws(() => getTeamHomeAway(database, 999), /Team 999 was not found/);
});
