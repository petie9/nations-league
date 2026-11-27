import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createVenueIdentity, normalizePlaceKey } from "../../src/utils/venueIdentity.js";
import { openDatabase } from "../../src/db/database.js";
import { parseCsvFile } from "../../src/ingestion/cleanCsv.js";
import { importArchive } from "../../src/ingestion/importArchive.js";
import { listVenues } from "../../src/services/venueService.js";
import { writeArchiveFixture } from "../helpers/archiveFixture.js";

function createFixtureDatabase(t) {
  const archiveDir = mkdtempSync(path.join(os.tmpdir(), "nations-venues-"));
  t.after(() => rmSync(archiveDir, { recursive: true, force: true }));
  writeArchiveFixture(archiveDir);
  const database = openDatabase(":memory:");
  t.after(() => database.close());
  importArchive({ database, archiveDir });
  return database;
}

test("normalizes venue identity by stadium, city, and country", () => {
  const venue = createVenueIdentity({
    matchId: 7,
    stadiumName: " Wembley Stadium ",
    city: " London ",
    countryCode: "eng",
  });
  assert.equal(venue.key, "wembley stadium|london|eng");
  assert.equal(venue.stadiumName, "Wembley Stadium");
  assert.equal(venue.city, "London");
});

test("does not merge venues by stadium name alone when location is incomplete", () => {
  const first = createVenueIdentity({ matchId: 1, stadiumName: "Unknown Ground", city: "", countryCode: "" });
  const second = createVenueIdentity({ matchId: 2, stadiumName: "Unknown Ground", city: "", countryCode: "" });
  assert.notEqual(first.key, second.key);
});

test("reports approximate coordinates only when a reviewed lookup is present", (t) => {
  const database = createFixtureDatabase(t);
  const venueId = database.prepare("SELECT venue_id FROM venues LIMIT 1").get().venue_id;

  assert.equal(listVenues(database).data[0].locationPrecision, "unavailable");
  database.prepare(`
    UPDATE venues
    SET latitude = 51.5, longitude = -0.12, location_precision = 'approximate_city',
        coordinate_source = 'test source'
    WHERE venue_id = ?
  `).run(venueId);
  const venue = listVenues(database).data[0];
  assert.equal(venue.locationPrecision, "approximate_city");
  assert.equal(venue.coordinateSource, "test source");
});

test("provides an attributed approximate city point for each completed-match host city", () => {
  const locations = JSON.parse(readFileSync(
    fileURLToPath(new URL("../../src/data/venue-locations.json", import.meta.url)),
    "utf8",
  ));
  const archivePath = fileURLToPath(new URL("../../../archive/finished_matches.csv", import.meta.url));
  const rows = parseCsvFile(archivePath, {
    requiredColumns: ["stadium_city", "stadium_country_code"],
  });
  const hostPlaces = new Set(rows.map((row) => normalizePlaceKey(row.stadium_city, row.stadium_country_code)));
  const missing = [...hostPlaces].filter((key) => !locations[key]);

  assert.equal(hostPlaces.size, 64);
  assert.deepEqual(missing, []);
  for (const [key, location] of Object.entries(locations)) {
    assert.ok(Number.isFinite(location.latitude), key);
    assert.ok(Number.isFinite(location.longitude), key);
    assert.match(location.source, /^OpenStreetMap city-centre reference:/, key);
  }
});
