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
  assert.match(model.blocks[0], /2026-09-01: A/);
  assert.doesNotMatch([...model.blocks, ...model.legs.flatMap(({ from, to }) => [from, to])].join(" "), /\[match \d+\]/);
  assert.deepEqual(model.stops.map(({ matchId }) => matchId), [1, 2, 3]);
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
  assert.doesNotMatch([...model.blocks, ...model.legs.flatMap(({ from, to }) => [from, to])].join(" "), /\[match \d+\]/);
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

test("keeps every supplied route leg, including the final Trnava zero leg", () => {
  const venue = (venueId, stadiumName, city, latitude, longitude) => ({
    venueId, stadiumName, city, countryCode: "HUN",
    latitude, longitude, locationPrecision: "approximate_city",
  });
  const block = (matchId, kickoffDate, matchVenue) => ({
    date: kickoffDate, ordered: true,
    matches: [{ matchId, kickoffDate, venue: matchVenue }],
  });
  const leg = (fromBlock, toBlock, distanceKm) => ({
    fromBlock, toBlock, status: "known", distanceKm, reason: null,
  });
  const budapest = venue(1, "Puskás Aréna", "Budapest", 47.4979, 19.0402);
  const belfast = venue(2, "Clearer Twist National Stadium at Windsor Park", "Belfast", 54.581, -5.956);
  const trnava = venue(3, "Štadión Antona Malatinského", "Trnava", 48.3774, 17.5872);
  const hungary = createTravelModel({
    team: { teamName: "Hungary" }, completeness: "complete", totalKm: 3950.7,
    blocks: [
      block(2048012, "2026-09-25", budapest),
      block(2047986, "2026-09-28", belfast),
      block(2047962, "2026-10-02", budapest),
      block(2047932, "2026-10-05", trnava),
    ],
    legs: [leg(0, 1, 1902.4), leg(1, 2, 1902.4), leg(2, 3, 145.9)],
  });
  assert.deepEqual(
    hungary.legs.map((journeyLeg) => journeyLeg.distanceLabel),
    ["1902.4 km", "1902.4 km", "145.9 km"],
  );
  assert.match(hungary.legs[2].from, /Puskás Aréna/);
  assert.match(hungary.legs[2].to, /Štadión Antona Malatinského/);

  const ukraine = createTravelModel({
    team: { teamName: "Ukraine" }, completeness: "complete", totalKm: 4379.3,
    blocks: [
      block(2048012, "2026-09-25", budapest),
      block(2047991, "2026-09-28", venue(4, "Boris Paichadze National Stadium", "Tbilisi", 41.7151, 44.8271)),
      block(2047959, "2026-10-02", trnava),
      block(2047932, "2026-10-05", trnava),
    ],
    legs: [leg(0, 1, 2128.9), leg(1, 2, 2250.4), leg(2, 3, 0)],
  });
  assert.equal(ukraine.stops.length, 4);
  assert.equal(ukraine.legs.length, 3);
  assert.equal(ukraine.legs[2].distanceLabel, "0.0 km");
  assert.match(ukraine.legs[2].from, /2026-10-02/);
  assert.match(ukraine.legs[2].to, /2026-10-05/);
});
