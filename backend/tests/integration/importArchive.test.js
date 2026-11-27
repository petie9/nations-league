import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { openDatabase } from "../../src/db/database.js";
import { importArchive } from "../../src/ingestion/importArchive.js";
import { writeArchiveFixture } from "../helpers/archiveFixture.js";

function createTemporaryArchive(t, options = {}) {
  const root = mkdtempSync(path.join(os.tmpdir(), "nations-archive-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeArchiveFixture(root, options);
  return root;
}

test("imports archive summaries, upserts authoritative finished matches, and reports counts", (t) => {
  const archiveDir = createTemporaryArchive(t);
  const database = openDatabase(":memory:");
  t.after(() => database.close());

  const report = importArchive({ database, archiveDir });

  assert.equal(report.files["matches.csv"].accepted, 2);
  assert.equal(report.files["finished_matches.csv"].accepted, 1);
  assert.equal(database.prepare("SELECT COUNT(*) AS count FROM matches").get().count, 2);
  assert.equal(
    database.prepare("SELECT home_score FROM matches WHERE match_id = 1").get().home_score,
    2,
  );
  assert.equal(
    database.prepare("SELECT status FROM matches WHERE match_id = 2").get().status,
    "UPCOMING",
  );
  assert.equal(database.prepare("SELECT COUNT(*) AS count FROM players").get().count, 1);
  assert.equal(
    database.prepare("SELECT stadium_city FROM venues WHERE venue_id = 1").get().stadium_city,
    "London",
  );
  assert.equal(report.summary.matches, 2);
  assert.equal(report.summary.players, 1);
});

test("rolls back a refresh when a source row references an unknown team", (t) => {
  const archiveDir = createTemporaryArchive(t);
  const database = openDatabase(":memory:");
  t.after(() => database.close());
  importArchive({ database, archiveDir });

  writeArchiveFixture(archiveDir, { invalidHomeTeam: true });

  assert.throws(
    () => importArchive({ database, archiveDir }),
    /home_team_id.*999|unknown.*team/i,
  );
  assert.equal(database.prepare("SELECT COUNT(*) AS count FROM matches").get().count, 2);
  assert.equal(
    database.prepare("SELECT home_score FROM matches WHERE match_id = 1").get().home_score,
    2,
  );
});

test("rejects unsupported player categories without replacing the prior database", (t) => {
  const archiveDir = createTemporaryArchive(t);
  const database = openDatabase(":memory:");
  t.after(() => database.close());
  importArchive({ database, archiveDir });

  writeArchiveFixture(archiveDir, { invalidPlayerPosition: true });
  assert.throws(
    () => importArchive({ database, archiveDir }),
    /position.*UNKNOWN/i,
  );
  assert.equal(database.prepare("SELECT COUNT(*) AS count FROM players").get().count, 1);
  assert.equal(database.prepare("SELECT player_name FROM players").get().player_name, "Test Player");
});

test("fails if a required source header is missing", (t) => {
  const archiveDir = createTemporaryArchive(t);
  writeFileSync(path.join(archiveDir, "group_standings.csv"), "league_name,group_name\n", "utf8");
  const database = openDatabase(":memory:");
  t.after(() => database.close());

  assert.throws(
    () => importArchive({ database, archiveDir }),
    /group_standings\.csv.*team_id/,
  );
  assert.equal(database.prepare("SELECT COUNT(*) AS count FROM teams").get().count, 0);
});

test("reports category rows without treating them as additional players or teams", (t) => {
  const archiveDir = createTemporaryArchive(t, { includeCategories: true });
  const database = openDatabase(":memory:");
  t.after(() => database.close());

  const report = importArchive({ database, archiveDir });

  assert.equal(report.files["players_latest.csv"].skipped, 2);
  assert.equal(report.files["players_latest.csv"].rejected, 2);
  assert.equal(report.files["teams_latest.csv"].skipped, 2);
  assert.equal(database.prepare("SELECT COUNT(*) AS count FROM players").get().count, 1);
  assert.equal(database.prepare("SELECT COUNT(*) AS count FROM teams").get().count, 2);
});
