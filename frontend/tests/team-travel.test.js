import assert from "node:assert/strict";
import test from "node:test";
import { createTravelModel } from "../src/utils/teamTravel.js";

test("provides readable zero, unknown and partial journey details", () => {
  const model = createTravelModel({
    team: { teamName: "Example" }, completeness: "partial", totalKm: 0,
    blocks: [
      { date: "2026-09-01", ordered: true, matches: [{ matchId: 1, kickoffDate: "2026-09-01", venue: { stadiumName: "A", latitude: 0, longitude: 0, locationPrecision: "approximate_city" } }] },
      { date: "2026-09-02", ordered: true, matches: [{ matchId: 2, kickoffDate: "2026-09-02", venue: { stadiumName: "B", latitude: 0, longitude: 0, locationPrecision: "approximate_city" } }] },
      { date: "2026-09-03", ordered: true, matches: [{ matchId: 3, kickoffDate: "2026-09-03", venue: null }] },
    ],
    legs: [
      { fromBlock: 0, toBlock: 1, status: "known", distanceKm: 0, reason: null },
      { fromBlock: 1, toBlock: 2, status: "unavailable", distanceKm: null, reason: "location_unavailable" },
    ],
  });
  assert.match(model.summary, /partial/i);
  assert.equal(model.legs[0].distanceLabel, "0.0 km");
  assert.match(model.legs[1].distanceLabel, /unavailable/i);
  assert.match(model.legs[0].from, /A/);
  assert.match(model.legs[1].to, /unavailable/i);
});

test("labels unordered blocks and no measurable journey", () => {
  const model = createTravelModel({
    team: { teamName: "Example" }, completeness: "unavailable", totalKm: null,
    blocks: [{ date: "2026-09-01", ordered: false, matches: [
      { matchId: 1, kickoffDate: "2026-09-01", venue: { stadiumName: "A" } },
      { matchId: 2, kickoffDate: "2026-09-01", venue: { stadiumName: "B" } },
    ] }],
    legs: [{ fromBlock: 0, toBlock: 0, status: "unavailable", distanceKm: null, reason: "ambiguous_order" }],
  });
  assert.match(model.summary, /unavailable/i);
  assert.match(model.legs[0].distanceLabel, /order/i);
  assert.match(model.legs[0].from, /unordered/i);
});

test("builds map geometry only for known ordered legs, retaining zero and overlapping legs", () => {
  const stop = (id, latitude, longitude) => ({
    ordered: true, matches: [{ matchId: id, kickoffDate: `2026-09-0${id}`,
      venue: { stadiumName: `Ground ${id}`, latitude, longitude, locationPrecision: "approximate_city" } }],
  });
  const model = createTravelModel({
    team: { teamName: "Example" }, completeness: "partial", totalKm: 222.4,
    blocks: [stop(1, 0, 0), stop(2, 0, 1), stop(3, 0, 0), stop(4, 0, 0),
      { ordered: false, matches: [stop(5, 0, 2).matches[0], stop(6, 0, 3).matches[0]] }],
    legs: [
      { fromBlock: 0, toBlock: 1, status: "known", distanceKm: 111.2 },
      { fromBlock: 1, toBlock: 2, status: "known", distanceKm: 111.2 },
      { fromBlock: 2, toBlock: 3, status: "known", distanceKm: 0 },
      { fromBlock: 3, toBlock: 4, status: "unavailable", distanceKm: null, reason: "ambiguous_order" },
      { fromBlock: 4, toBlock: 4, status: "unavailable", distanceKm: null, reason: "ambiguous_order" },
    ],
  });
  assert.equal(model.stops.length, 6);
  assert.deepEqual(model.legs[0].coordinates, [[0, 0], [0, 1]]);
  assert.deepEqual(model.legs[1].coordinates, [[0, 1], [0, 0]]);
  assert.equal(model.legs[2].zeroDistance, true);
  assert.equal(model.legs[3].coordinates, null);
  assert.equal(model.legs[4].coordinates, null);
  assert.equal(model.stops[4].ordered, false);
});
