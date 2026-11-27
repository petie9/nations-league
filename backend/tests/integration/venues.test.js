import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createApp } from "../../src/app.js";
import { openDatabase } from "../../src/db/database.js";
import { importArchive } from "../../src/ingestion/importArchive.js";
import { writeArchiveFixture } from "../helpers/archiveFixture.js";

async function withApplication(t, fixtureOptions = {}, locations = {}) {
  const archiveDir = mkdtempSync(path.join(os.tmpdir(), "nations-venue-api-"));
  t.after(() => rmSync(archiveDir, { recursive: true, force: true }));
  writeArchiveFixture(archiveDir, fixtureOptions);
  const database = openDatabase(":memory:");
  t.after(() => database.close());
  importArchive({ database, archiveDir, locations });
  const server = createApp({ database }).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));
  return { baseUrl: `http://127.0.0.1:${server.address().port}/api/v1`, database };
}

test("lists venues and only completed matches for a selected venue", async (t) => {
  const { baseUrl } = await withApplication(t);
  const venuesResponse = await fetch(`${baseUrl}/venues`);
  const venues = await venuesResponse.json();
  assert.equal(venuesResponse.status, 200);
  assert.equal(venues.data.length, 1);
  assert.equal(venues.data[0].stadiumName, "Wembley Stadium");
  assert.equal(venues.data[0].locationPrecision, "unavailable");
  assert.deepEqual(venues.data[0].participatingTeamIds, [1, 2]);

  const matchesResponse = await fetch(`${baseUrl}/venues/${venues.data[0].venueId}/matches`);
  const matches = await matchesResponse.json();
  assert.equal(matchesResponse.status, 200);
  assert.equal(matches.data.length, 1);
  assert.equal(matches.data[0].status, "FINISHED");
  assert.equal(matches.data[0].homeScore, 2);
});

test("validates pagination and returns not-found for an unknown venue", async (t) => {
  const { baseUrl } = await withApplication(t);
  const invalidResponse = await fetch(`${baseUrl}/venues/1/matches?page=0`);
  assert.equal(invalidResponse.status, 400);

  const missingResponse = await fetch(`${baseUrl}/venues/999/matches`);
  const missing = await missingResponse.json();
  assert.equal(missingResponse.status, 404);
  assert.equal(missing.error.code, "NOT_FOUND");

  const removedMatchRoutes = await Promise.all([
    fetch(`${baseUrl}/matches`),
    fetch(`${baseUrl}/matches/analytics`),
    fetch(`${baseUrl}/matches/1`),
  ]);
  assert.deepEqual(removedMatchRoutes.map((response) => response.status), [404, 404, 404]);
});

test("returns completed home outcomes per venue and ignores scheduled or score-incomplete matches", async (t) => {
  const { baseUrl, database } = await withApplication(t, {
    additionalFinishedMatches: [
      {
        match_id: "3",
        matchday: "2",
        kickoff_date: "2026-10-01",
        stadium_name: "Puskas Arena",
        stadium_city: "Budapest",
        stadium_country_code: "HUN",
        home_score: "2",
        away_score: "1",
        result: "HOME_WIN",
        winner_team_id: "1",
        total_goals: "3",
        goal_difference: "1",
        home_points: "3",
        away_points: "0",
      },
      {
        match_id: "4",
        matchday: "3",
        kickoff_date: "2026-10-02",
        stadium_name: "Puskas Arena",
        stadium_city: "Budapest",
        stadium_country_code: "HUN",
        home_score: "1",
        away_score: "1",
        result: "DRAW",
        winner_team_id: "",
        total_goals: "2",
        goal_difference: "0",
        home_points: "1",
        away_points: "1",
      },
      {
        match_id: "5",
        matchday: "4",
        kickoff_date: "2026-10-03",
        stadium_name: "Puskas Arena",
        stadium_city: "Budapest",
        stadium_country_code: "HUN",
        home_score: "0",
        away_score: "3",
        result: "AWAY_WIN",
        winner_team_id: "2",
        total_goals: "3",
        goal_difference: "3",
        home_points: "0",
        away_points: "3",
      },
      {
        match_id: "6",
        matchday: "2",
        kickoff_date: "2026-10-01",
        stadium_name: "Groupama Arena",
        stadium_city: "Budapest",
        stadium_country_code: "HUN",
      },
    ],
    additionalUpcomingMatches: [
      {
        match_id: "7",
        stadium_name: "Puskas Arena",
        stadium_city: "Budapest",
        stadium_country_code: "HUN",
      },
    ],
  }, {
    "budapest|hun": {
      latitude: 47.4979,
      longitude: 19.0402,
      source: "fixture city location",
    },
  });
  const puskasId = database.prepare(
    "SELECT venue_id FROM venues WHERE stadium_name = 'Puskas Arena'",
  ).get().venue_id;
  database.prepare(`
    INSERT INTO teams (team_id, team_name, team_code, country_code)
    VALUES (3, 'Test Team', 'TST', 'TST')
  `).run();
  database.prepare(`
    INSERT INTO matches (
      match_id, status, kickoff_date, league_name, group_name,
      home_team_id, away_team_id, home_score, away_score, result, venue_id
    ) VALUES (8, 'FINISHED', '2026-10-04', 'League A', 'Group A1',
      3, 2, NULL, 1, NULL, ?)
  `).run(puskasId);
  database.prepare(`
    INSERT INTO matches (
      match_id, status, kickoff_date, league_name, group_name,
      home_team_id, away_team_id, home_score, away_score, result, venue_id
    ) VALUES (9, 'UPCOMING', '2027-03-01', 'League A', 'Group A1',
      3, 1, NULL, NULL, NULL, ?)
  `).run(puskasId);
  database.prepare(`
    UPDATE matches
    SET group_name = 'Group A2'
    WHERE venue_id = ? AND status = 'FINISHED' AND home_score IS NOT NULL
  `).run(puskasId);
  database.prepare(`
    INSERT INTO matches (
      match_id, status, kickoff_date, league_name, group_name,
      home_team_id, away_team_id, home_score, away_score, venue_id
    ) VALUES
      (10, 'FINISHED', '2026-10-05', 'League A', 'Group B1', 3, 2, NULL, NULL, ?),
      (11, 'FINISHED', '2026-10-06', 'League A', 'Group A1', 1, 2, NULL, NULL, ?),
      (12, 'UPCOMING', '2027-03-02', 'League A', 'Group C1', 1, 2, NULL, NULL, ?),
      (13, 'FINISHED', '2026-10-07', 'League A', 'Group X9', 2, 1, NULL, NULL, ?)
  `).run(puskasId, puskasId, puskasId, puskasId);

  const response = await fetch(`${baseUrl}/venues`);
  const result = await response.json();
  const puskas = result.data.find((venue) => venue.stadiumName === "Puskas Arena");
  const groupama = result.data.find((venue) => venue.stadiumName === "Groupama Arena");

  assert.equal(response.status, 200);
  assert.deepEqual(puskas.homeMatchOutcomes, ["HOME_WIN", "DRAW", "AWAY_WIN"]);
  assert.deepEqual(puskas.groupCodes, ["A1", "A2", "B1"]);
  assert.deepEqual(groupama.homeMatchOutcomes, ["HOME_WIN"]);
  assert.deepEqual(groupama.groupCodes, ["A1"]);
  assert.deepEqual(puskas.participatingTeamIds, [1, 2]);
  assert.deepEqual(groupama.participatingTeamIds, [1, 2]);
  assert.equal(puskas.latitude, groupama.latitude);
  assert.equal(puskas.longitude, groupama.longitude);
});
