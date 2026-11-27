import assert from "node:assert/strict";
import test from "node:test";
import {
  createOverviewViewModel,
  normalizeOverviewFilters,
} from "../src/utils/overview.js";

test("normalizes overview filters and omits empty controls", () => {
  assert.deepEqual(
    normalizeOverviewFilters({
      league: " League A ",
      group: "",
      matchday: "2",
      dateFrom: "2026-09-24",
      dateTo: "",
    }),
    { league: "League A", matchday: 2, dateFrom: "2026-09-24" },
  );
});

test("provides consistent chart and readable table alternatives", () => {
  const model = createOverviewViewModel({
    completedMatches: 10,
    upcomingFixtures: 4,
    goals: 25,
    homeWins: 5,
    draws: 3,
    awayWins: 2,
    averageGoalsPerMatch: 2.5,
    attendance: null,
  });

  assert.deepEqual(model.resultsChart.labels, ["Home wins", "Draws", "Away wins"]);
  assert.deepEqual(model.resultsChart.values, [5, 3, 2]);
  assert.deepEqual(model.tableRows[3], ["Average goals per completed match", "2.50"]);
  assert.deepEqual(model.tableRows[4], ["Recorded attendance", "Not available"]);
});

test("rejects invalid matchday filter values instead of silently coercing them", () => {
  assert.throws(() => normalizeOverviewFilters({ matchday: "1.5" }), /Matchday must be a positive integer/);
});
