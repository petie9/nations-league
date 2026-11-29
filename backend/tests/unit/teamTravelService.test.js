import assert from "node:assert/strict";
import test from "node:test";
import { createTravelJourney } from "../../src/services/teamTravelService.js";

const team = { teamId: 1, teamName: "Example", teamCode: "EXA" };
function match(id, date, time, lat, lon, precision = "approximate_city") {
  return {
    matchId: id, kickoffDate: date, kickoffTime: time,
    venue: lat === null ? null : {
      venueId: id, stadiumName: `Ground ${id}`, city: "City", countryCode: "EXA",
      latitude: lat, longitude: lon, locationPrecision: precision,
    },
  };
}
const time = (day) => `2026-09-${day}T12:00:00Z`;
const rounded = (value) => Math.round(value * 10) / 10;

test("agrees with independently calculated spherical distances across five teams", () => {
  for (const [index, points] of [
    [[0, 0], [0, 1], [1, 1]],
    [[51.5, -0.12], [48.86, 2.35], [52.52, 13.4]],
    [[0, 0], [0, 0], [0, 2]],
    [[40, -74], [35, 139], [-33, 151]],
    [[89, 0], [89, 180], [0, 180]],
  ].entries()) {
    const matches = points.map(([lat, lon], i) => match(i + 1, `2026-09-0${i + 1}`, time(`0${i + 1}`), lat, lon));
    const raw = points.slice(1).map(([lat, lon], i) => {
      const radians = (value) => value * Math.PI / 180;
      const [previousLat, previousLon] = points[i];
      return 6371.0088 * Math.acos(Math.max(-1, Math.min(1,
        Math.sin(radians(previousLat)) * Math.sin(radians(lat))
        + Math.cos(radians(previousLat)) * Math.cos(radians(lat)) * Math.cos(radians(lon - previousLon)),
      )));
    });
    const journey = createTravelJourney({ ...team, teamId: index + 1 }, matches);
    assert.deepEqual(journey.legs.map((leg) => leg.distanceKm), raw.map(rounded));
    assert.equal(journey.totalKm, rounded(raw.reduce((sum, distance) => sum + distance, 0)));
    assert.equal(journey.completeness, "complete");
  }
});

test("preserves missing venues and never bridges unknown legs", () => {
  const journey = createTravelJourney(team, [
    match(1, "2026-09-01", time("01"), 0, 0),
    match(2, "2026-09-02", time("02"), 0, 1),
    match(3, "2026-09-03", time("03"), null, null),
    match(4, "2026-09-04", time("04"), 0, 2),
  ]);
  assert.equal(journey.completeness, "partial");
  assert.deepEqual(journey.legs.map((leg) => leg.reason), [null, "location_unavailable", "location_unavailable"]);
  assert.equal(journey.totalKm, 111.2);
  assert.equal(createTravelJourney(team, [match(1, "2026-09-01", null, 0, 0)]).totalKm, null);
});

test("handles ambiguous same-day ordering, equal times and UTC order", () => {
  const ambiguous = createTravelJourney(team, [
    match(1, "2026-09-01", time("01"), 0, 0),
    match(2, "2026-09-02", null, 0, 1),
    match(3, "2026-09-02", time("02"), 0, 2),
    match(4, "2026-09-03", time("03"), 0, 3),
  ]);
  assert.equal(ambiguous.blocks[1].ordered, false);
  assert.equal(ambiguous.totalKm, null);
  assert.ok(ambiguous.legs.every((leg) => leg.reason === "ambiguous_order"));
  const ties = createTravelJourney(team, [
    match(2, "2026-09-01", time("01"), 0, 1),
    match(1, "2026-09-01", time("01"), 0, 0),
  ]);
  assert.deepEqual(ties.blocks.map((block) => block.matches[0].matchId), [1, 2]);
  const utc = createTravelJourney(team, [
    match(1, "2026-09-01", "2026-09-02T01:00:00Z", 0, 0),
    match(2, "2026-09-02", "2026-09-01T23:00:00Z", 0, 1),
  ]);
  assert.deepEqual(utc.blocks.map((block) => block.matches[0].matchId), [2, 1]);
});

test("treats invalid and unavailable coordinates as unknown", () => {
  const journey = createTravelJourney(team, [
    match(1, "2026-09-01", time("01"), 91, 0),
    match(2, "2026-09-02", time("02"), 0, 0, "unavailable"),
  ]);
  assert.equal(journey.totalKm, null);
  assert.equal(journey.legs[0].reason, "location_unavailable");
  assert.deepEqual(
    journey.blocks.map((block) => {
      const { latitude, longitude, locationPrecision } = block.matches[0].venue;
      return { latitude, longitude, locationPrecision };
    }),
    [
      { latitude: null, longitude: null, locationPrecision: "unavailable" },
      { latitude: null, longitude: null, locationPrecision: "unavailable" },
    ],
  );
});

test("exposes valid city coordinates and preserves missing venues", () => {
  const journey = createTravelJourney(team, [
    match(1, "2026-09-01", time("01"), 51.5, -0.12),
    match(2, "2026-09-02", time("02"), null, null),
  ]);
  assert.deepEqual(
    (({ latitude, longitude, locationPrecision }) => ({ latitude, longitude, locationPrecision }))(journey.blocks[0].matches[0].venue),
    { latitude: 51.5, longitude: -0.12, locationPrecision: "approximate_city" },
  );
  assert.equal(journey.blocks[1].matches[0].venue, null);
});

test("rounds only after summing and does not invent an order when date and time conflict", () => {
  const short = createTravelJourney(team, [
    match(1, "2026-09-01", time("01"), 0, 0),
    match(2, "2026-09-02", time("02"), 0, 0.00054),
    match(3, "2026-09-03", time("03"), 0, 0.00108),
  ]);
  assert.deepEqual(short.legs.map((leg) => leg.distanceKm), [0.1, 0.1]);
  assert.equal(short.totalKm, 0.1);
  const conflicting = createTravelJourney(team, [
    match(1, "2026-09-01", "2026-09-03T12:00:00Z", 0, 0),
    match(2, "2026-09-02", null, 0, 1),
    match(3, "2026-09-03", "2026-09-01T12:00:00Z", 0, 2),
  ]);
  assert.equal(conflicting.blocks.length, 1);
  assert.equal(conflicting.blocks[0].date, null);
  assert.equal(conflicting.blocks[0].ordered, false);
  assert.equal(conflicting.totalKm, null);
});

test("retains a final zero-distance leg between repeated stadium stops", () => {
  const journey = createTravelJourney(team, [
    match(2048012, "2026-09-25", "2026-09-25T18:45:00Z", 47.4979, 19.0402),
    match(2047991, "2026-09-28", "2026-09-28T16:00:00Z", 41.7151, 44.8271),
    match(2047959, "2026-10-02", "2026-10-02T18:45:00Z", 48.3774, 17.5872),
    match(2047932, "2026-10-05", "2026-10-05T18:45:00Z", 48.3774, 17.5872),
  ]);

  assert.deepEqual(
    journey.blocks.map((block) => block.matches[0].matchId),
    [2048012, 2047991, 2047959, 2047932],
  );
  assert.equal(journey.legs.length, 3);
  assert.deepEqual(journey.legs[2], {
    fromBlock: 2, toBlock: 3, status: "known", distanceKm: 0, reason: null,
  });
});
