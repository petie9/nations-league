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

test("counts completed matches with unknown results as unclassified, even when scores exist", (t) => {
  const database = createFixtureDatabase(t);
  database.exec(`
    INSERT INTO matches (match_id, status, kickoff_date, league_name, group_name, matchday,
      home_team_id, away_team_id, home_score, away_score, result)
    VALUES (3, 'FINISHED', '2026-10-10', 'League A', 'Group A1', 2, 1, 2, 2, 0, NULL),
      (4, 'FINISHED', '2026-10-11', 'League A', 'Group A1', 2, 2, 1, 1, 1, NULL);
  `);
  const full = getTeamHomeAway(database, 1);
  assert.deepEqual(full.home, { matchesPlayed: 2, wins: 1, draws: 0, losses: 0 });
  assert.deepEqual(full.away, { matchesPlayed: 1, wins: 0, draws: 0, losses: 0 });
  const filtered = getTeamHomeAway(database, 1, { group: "Group A1", matchday: 2 });
  assert.deepEqual(filtered.home, { matchesPlayed: 1, wins: 0, draws: 0, losses: 0 });
  assert.deepEqual(filtered.away, { matchesPlayed: 1, wins: 0, draws: 0, losses: 0 });
});
