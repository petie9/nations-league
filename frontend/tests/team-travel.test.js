import assert from "node:assert/strict";
import test from "node:test";
import { createTravelModel } from "../src/utils/teamTravel.js";

test("provides readable zero, unknown and partial journey details", () => {
  const model = createTravelModel({
    team: { teamName: "Example" }, completeness: "partial", totalKm: 0,
    blocks: [
      { date: "2026-09-01", ordered: true, matches: [{ matchId: 1, kickoffDate: "2026-09-01", venue: { stadiumName: "A" } }] },
      { date: "2026-09-02", ordered: true, matches: [{ matchId: 2, kickoffDate: "2026-09-02", venue: { stadiumName: "B" } }] },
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
