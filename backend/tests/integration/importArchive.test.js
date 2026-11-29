import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { openDatabase } from "../../src/db/database.js";
import { importArchive } from "../../src/ingestion/importArchive.js";
import { formatImportReport } from "../../src/ingestion/importReport.js";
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

test("rejects negative home and away scores in both match sources", (t) => {
  for (const [fileName, scoreColumn] of [
    ["matches.csv", "home_score"],
    ["matches.csv", "away_score"],
    ["finished_matches.csv", "home_score"],
    ["finished_matches.csv", "away_score"],
  ]) {
    const archiveDir = createTemporaryArchive(t);
    const database = openDatabase(":memory:");
    t.after(() => database.close());
    importArchive({ database, archiveDir });

    const filePath = path.join(archiveDir, fileName);
    const lines = readFileSync(filePath, "utf8").split("\r\n");
    const headers = lines[0].replace(/^\uFEFF/, "").split(",");
    const fields = lines[1].split(",");
    fields[headers.indexOf(scoreColumn)] = "-1";
    lines[1] = fields.join(",");
    writeFileSync(filePath, lines.join("\r\n"), "utf8");

    assert.throws(
      () => importArchive({ database, archiveDir }),
      /row 2: Match scores cannot be negative/,
    );
    assert.equal(database.prepare("SELECT home_score FROM matches WHERE match_id = 1").get().home_score, 2);
  }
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

test("skips invalid primary IDs across sources without modifying the CSV files", (t) => {
  const archiveDir = createTemporaryArchive(t);
  const cases = [
    ["teams_summary.csv", "team_id", ""],
    ["players_summary.csv", "player_id", "1.5"],
    ["matches.csv", "match_id", "not-an-id"],
    ["finished_matches.csv", "match_id", "0"],
    ["group_standings.csv", "team_id", "9007199254740992"],
  ];
  const originals = new Map();
  for (const [fileName, idColumn, invalidId] of cases) {
    const filePath = path.join(archiveDir, fileName);
    const lines = readFileSync(filePath, "utf8").split("\r\n");
    const headers = lines[0].replace(/^\uFEFF/, "").split(",");
    const values = lines[1].split(",");
    values[headers.indexOf(idColumn)] = invalidId;
    if (fileName === "players_summary.csv") values[headers.indexOf("team_id")] = "invalid";
    lines.splice(1, 0, values.join(","));
    const content = lines.join("\r\n");
    writeFileSync(filePath, content, "utf8");
    originals.set(fileName, content);
  }
  const database = openDatabase(":memory:");
  t.after(() => database.close());

  const report = importArchive({ database, archiveDir });

  for (const [fileName] of cases) {
    assert.equal(report.files[fileName].skipped, 1);
    assert.equal(report.files[fileName].accepted, report.files[fileName].rows - 1);
    assert.equal(report.files[fileName].skippedRows[0].row, 2);
    assert.equal(readFileSync(path.join(archiveDir, fileName), "utf8"), originals.get(fileName));
    assert.match(formatImportReport(report), new RegExp(`${fileName.replace(".", "\\.")}:[\\s\\S]*row 2:`));
  }
  assert.equal(report.summary.teams, 2);
  assert.equal(report.summary.players, 1);
  assert.equal(report.summary.matches, 2);
  assert.equal(report.summary.standings, 2);
});

test("reports the original row number for errors after skipped IDs", (t) => {
  const archiveDir = createTemporaryArchive(t, { invalidPlayerPosition: true });
  const filePath = path.join(archiveDir, "players_summary.csv");
  const lines = readFileSync(filePath, "utf8").split("\r\n");
  lines.splice(1, 0, lines[1].replace(/^10,/, ","));
  writeFileSync(filePath, lines.join("\r\n"), "utf8");
  const database = openDatabase(":memory:");
  t.after(() => database.close());

  assert.throws(() => importArchive({ database, archiveDir }), /players_summary\.csv row 3:.*position/);
});

test("still rejects duplicate primary IDs after skipping an invalid one", (t) => {
  const archiveDir = createTemporaryArchive(t);
  const filePath = path.join(archiveDir, "players_summary.csv");
  const lines = readFileSync(filePath, "utf8").split("\r\n");
  lines.splice(1, 0, lines[1].replace(/^10,/, ","));
  lines.splice(3, 0, lines[2]);
  writeFileSync(filePath, lines.join("\r\n"), "utf8");
  const database = openDatabase(":memory:");
  t.after(() => database.close());

  assert.throws(() => importArchive({ database, archiveDir }), /players_summary\.csv row 4: duplicate playerId 10/);
});
