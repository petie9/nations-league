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
    resultsByMatchday: [
      { matchday: 1, homeWins: 3, draws: 1, awayWins: 1, unknownResults: 0 },
      { matchday: null, homeWins: 2, draws: 2, awayWins: 1, unknownResults: 1 },
    ],
    goalsByMatchday: [
      { matchday: 1, goals: 0, scoredMatches: 1, missingScoreMatches: 0 },
      { matchday: 2, goals: 3, scoredMatches: 1, missingScoreMatches: 1 },
      { matchday: 3, goals: null, scoredMatches: 0, missingScoreMatches: 1 },
      { matchday: null, goals: 2, scoredMatches: 1, missingScoreMatches: 0 },
    ],
  });

  assert.deepEqual(model.resultsChart.labels, ["Matchday 1", "Unknown matchday"]);
  assert.deepEqual(model.resultsChart.datasets.map((item) => item.data), [[3, 2], [1, 2], [1, 1], [0, 1]]);
  assert.match(model.resultsSummary, /5 home wins, 3 draws, 2 away wins/i);
  assert.deepEqual(model.tableRows[3], ["Average goals per completed match", "2.50"]);
  assert.deepEqual(model.tableRows[4], ["Recorded attendance", "Not available"]);
  assert.deepEqual(model.goalsChart.labels, ["Matchday 1", "Matchday 2", "Matchday 3"]);
  assert.deepEqual(model.goalsChart.datasets[0].data, [0, 3, null]);
  assert.deepEqual(model.goalRows.map((row) => row.status), ["Complete", "Partial", "Unavailable", "Complete"]);
  assert.equal(model.goalRows[3].label, "Unknown matchday");
});

test("rejects invalid matchday filter values instead of silently coercing them", () => {
  assert.throws(() => normalizeOverviewFilters({ matchday: "1.5" }), /Matchday must be a positive integer/);
  assert.deepEqual(normalizeOverviewFilters({ matchday: 2 }), { matchday: 2 });
  assert.throws(() => normalizeOverviewFilters({ matchday: 1.5 }), /Matchday must be a positive integer/);
});

test("produces an empty matchday chart and zero summary for no completed results", () => {
  const model = createOverviewViewModel({
    completedMatches: 0, upcomingFixtures: 2, goals: 0, homeWins: 0, draws: 0, awayWins: 0,
    averageGoalsPerMatch: null, attendance: null, resultsByMatchday: [], goalsByMatchday: [],
  });
  assert.deepEqual(model.resultsChart.labels, []);
  assert.match(model.resultsSummary, /0 home wins, 0 draws, 0 away wins/);
  assert.deepEqual(model.goalsChart.labels, []);
});
