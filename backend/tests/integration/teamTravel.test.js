import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "../../src/app.js";
import { openDatabase } from "../../src/db/database.js";

async function setup(t, database = openDatabase(":memory:")) {
  if (database) t.after(() => database.close());
  const server = createApp({ database }).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())));
  return `http://127.0.0.1:${server.address().port}/api/v1`;
}

test("serves unpaginated travel, preserves unknown legs and validates requests", async (t) => {
  const database = openDatabase(":memory:");
  database.exec(`
    INSERT INTO teams (team_id, team_name, team_code) VALUES (1, 'One', 'ONE'), (2, 'Two', 'TWO');
    INSERT INTO venues (venue_id, stadium_name, latitude, longitude, location_precision, venue_key)
      VALUES (1, 'A', 0, 0, 'approximate_city', 'a'), (2, 'B', 0, 1, 'approximate_city', 'b');
    INSERT INTO matches (match_id, status, kickoff_date, league_name, home_team_id, away_team_id, venue_id)
      VALUES (1, 'FINISHED', '2026-09-01', 'League A', 1, 2, 1),
             (2, 'FINISHED', '2026-09-02', 'League A', 1, 2, 2),
             (3, 'FINISHED', '2026-09-03', 'League A', 1, 2, NULL),
             (4, 'UPCOMING', '2026-09-04', 'League A', 1, 2, 1);
  `);
  const base = await setup(t, database);
  const response = await fetch(`${base}/teams/1/travel`);
  assert.equal(response.status, 200);
  const { data } = await response.json();
  assert.equal(data.blocks.length, 3);
  assert.equal(data.totalKm, 111.2);
  assert.equal(data.completeness, "partial");
  assert.deepEqual(
    (({ latitude, longitude, locationPrecision }) => ({ latitude, longitude, locationPrecision }))(data.blocks[1].matches[0].venue),
    { latitude: 0, longitude: 1, locationPrecision: "approximate_city" },
  );
  assert.equal(data.blocks[2].matches[0].venue, null);
  assert.equal(data.legs[1].reason, "location_unavailable");
  assert.equal((await fetch(`${base}/teams/no/travel`)).status, 400);
  assert.equal((await fetch(`${base}/teams/999/travel`)).status, 404);
  assert.equal((await fetch(`${base}/teams/1/travel?matchday=1`)).status, 400);
});

test("returns a data-unavailable error when the database is unavailable", async (t) => {
  const base = await setup(t, null);
  const response = await fetch(`${base}/teams/1/travel`);
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error.code, "DATA_UNAVAILABLE");
});

test("returns all matches without pagination and distinguishes zero from no known legs", async (t) => {
  const database = openDatabase(":memory:");
  database.exec(`
    INSERT INTO teams (team_id, team_name, team_code) VALUES (1, 'One', 'ONE'), (2, 'Two', 'TWO'), (3, 'Three', 'THR');
    INSERT INTO venues (venue_id, stadium_name, latitude, longitude, location_precision, venue_key)
      VALUES (1, 'A', 0, 0, 'approximate_city', 'a');
  `);
  const insert = database.prepare(`
    INSERT INTO matches (match_id, status, kickoff_date, kickoff_time, league_name, home_team_id, away_team_id, venue_id)
    VALUES (?, 'FINISHED', ?, ?, 'League A', ?, 2, ?)
  `);
  for (let i = 0; i < 105; i++) {
    const date = new Date(Date.UTC(2026, 0, i + 1)).toISOString();
    insert.run(i + 1, date.slice(0, 10), date, 1, 1);
  }
  insert.run(106, "2026-09-01", null, 3, null);
  insert.run(107, "2026-09-02", null, 3, null);
  const base = await setup(t, database);
  const { data: full } = await (await fetch(`${base}/teams/1/travel`)).json();
  assert.equal(full.blocks.length, 105);
  assert.equal(full.legs.length, 104);
  assert.equal(full.totalKm, 0);
  assert.equal(full.completeness, "complete");
  const { data: unknown } = await (await fetch(`${base}/teams/3/travel`)).json();
  assert.equal(unknown.totalKm, null);
  assert.equal(unknown.completeness, "unavailable");
});

test("serializes the final zero-distance leg for repeated stadium visits", async (t) => {
  const database = openDatabase(":memory:");
  database.exec(`
    INSERT INTO teams (team_id, team_name, team_code) VALUES (1, 'Ukraine', 'UKR'), (2, 'Opponent', 'OPP');
    INSERT INTO venues (venue_id, stadium_name, latitude, longitude, location_precision, venue_key)
      VALUES (1, 'Puskás Aréna', 47.4979, 19.0402, 'approximate_city', 'budapest'),
             (2, 'Boris Paichadze National Stadium', 41.7151, 44.8271, 'approximate_city', 'tbilisi'),
             (3, 'Štadión Antona Malatinského', 48.3774, 17.5872, 'approximate_city', 'trnava');
    INSERT INTO matches (match_id, status, kickoff_date, kickoff_time, league_name, home_team_id, away_team_id, venue_id)
      VALUES (2048012, 'FINISHED', '2026-09-25', '2026-09-25T18:45:00Z', 'League A', 1, 2, 1),
             (2047991, 'FINISHED', '2026-09-28', '2026-09-28T16:00:00Z', 'League A', 2, 1, 2),
             (2047959, 'FINISHED', '2026-10-02', '2026-10-02T18:45:00Z', 'League A', 1, 2, 3),
             (2047932, 'FINISHED', '2026-10-05', '2026-10-05T18:45:00Z', 'League A', 2, 1, 3);
  `);
  const base = await setup(t, database);
  const { data } = await (await fetch(`${base}/teams/1/travel`)).json();

  assert.equal(data.blocks.length, 4);
  assert.equal(data.legs.length, 3);
  assert.deepEqual(data.legs[2], {
    fromBlock: 2, toBlock: 3, status: "known", distanceKm: 0, reason: null,
  });
});
