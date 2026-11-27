import assert from "node:assert/strict";
import test from "node:test";
import { openDatabase } from "../../src/db/database.js";

test("creates required tables and enforces IDs, foreign keys, and composite uniqueness", (t) => {
  const database = openDatabase(":memory:");
  t.after(() => database.close());

  database.prepare(
    "INSERT INTO teams (team_id, team_name, team_code) VALUES (?, ?, ?)",
  ).run(1, "England", "ENG");
  database.prepare(
    "INSERT INTO venues (stadium_name, stadium_city, stadium_country_code, venue_key) VALUES (?, ?, ?, ?)",
  ).run("Wembley Stadium", "London", "ENG", "wembley|london|eng");
  database.prepare(
    `INSERT INTO standings (
      league_name, group_name, team_id, position, played, won, drawn, lost,
      goals_for, goals_against, goal_difference, points
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run("League A", "Group A1", 1, 1, 0, 0, 0, 0, 0, 0, 0, 0);

  assert.equal(database.prepare("SELECT COUNT(*) AS count FROM teams").get().count, 1);
  assert.throws(
    () => database.prepare(
      `INSERT INTO standings (
        league_name, group_name, team_id, position, played, won, drawn, lost,
        goals_for, goals_against, goal_difference, points
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run("League A", "Group A1", 1, 2, 0, 0, 0, 0, 0, 0, 0, 0),
    /UNIQUE constraint failed/,
  );
  assert.throws(
    () => database.prepare(
      "INSERT INTO matches (match_id, status, kickoff_date, league_name, home_team_id, away_team_id) VALUES (?, ?, ?, ?, ?, ?)",
    ).run(99, "FINISHED", "2026-09-24", "League A", 1, 999),
    /FOREIGN KEY constraint failed/,
  );
  assert.throws(
    () => database.prepare("INSERT INTO teams (team_id, team_name, team_code) VALUES (?, ?, ?)").run(1, "Duplicate", "DUP"),
    /UNIQUE constraint failed/,
  );
  assert.throws(
    () => database.prepare(
      "INSERT INTO venues (stadium_name, stadium_city, stadium_country_code, venue_key) VALUES (?, ?, ?, ?)",
    ).run("Wembley Stadium", "London", "ENG", "wembley|london|eng"),
    /UNIQUE constraint failed/,
  );
});
