import assert from "node:assert/strict";
import test from "node:test";
import {
  createTeamAttemptsGoalsModel,
  createOverviewViewModel,
  normalizeOverviewFilters,
} from "../src/utils/overview.js";

test("groups exact coincident coordinates without dropping points and uses safe domains", () => {
  const teams = [
    { team: { teamId: 1, teamName: "Alpha", teamCode: "A" }, attempts: 0, goals: 0 },
    { team: { teamId: 2, teamName: "Beta", teamCode: "B" }, attempts: 0, goals: 0 },
    { team: { teamId: 3, teamName: "Gamma", teamCode: "C" }, attempts: 5, goals: 2 },
  ];
  const model = createTeamAttemptsGoalsModel({ teams, excludedTeams: 2 });
  assert.deepEqual(model.points, teams);
  assert.deepEqual(model.groups.map((group) => group.teams.map((row) => row.team.teamName)), [["Alpha", "Beta"], ["Gamma"]]);
  assert.equal(model.xMax, 5);
  assert.equal(model.yMax, 2);
  assert.equal(model.excludedTeams, 2);
  const zeros = createTeamAttemptsGoalsModel({ teams: teams.slice(0, 1), excludedTeams: 0 });
  assert.equal(zeros.xMax, 1);
  assert.equal(zeros.yMax, 1);
  assert.deepEqual(createTeamAttemptsGoalsModel({ teams: [], excludedTeams: 4 }).groups, []);
});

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

test("provides consistent chart data and accessible descriptions", () => {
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
    teamGoals: [],
    teamGoalsByMatchday: [],
    goalsByMatchday: [
      { matchday: 1, goals: 0, homeGoals: 0, awayGoals: 0, scoredMatches: 1, missingScoreMatches: 0 },
      { matchday: 2, goals: 3, homeGoals: 2, awayGoals: 1, scoredMatches: 1, missingScoreMatches: 1 },
      { matchday: 3, goals: null, homeGoals: null, awayGoals: null, scoredMatches: 0, missingScoreMatches: 1 },
      { matchday: null, goals: 2, homeGoals: 1, awayGoals: 1, scoredMatches: 1, missingScoreMatches: 0 },
    ],
  });

  assert.deepEqual(model.resultsChart.labels, ["Matchday 1", "Unknown matchday"]);
  assert.deepEqual(model.resultsChart.datasets.map((item) => item.data), [[3, 2], [1, 2], [1, 1], [0, 1]]);
  assert.match(model.resultsSummary, /5 home wins, 3 draws, 2 away wins/i);
  assert.equal(
    model.resultsAccessibleDescription,
    "Matchday 1: Home wins 3, Draws 1, Away wins 1. Unknown matchday: Home wins 2, Draws 2, Away wins 1, Unknown results 1.",
  );
  assert.equal("tableRows" in model, false);
  assert.deepEqual(model.goalsChart.labels, ["Matchday 1", "Matchday 2", "Unknown matchday"]);
  assert.deepEqual(model.goalsChart.datasets.map((dataset) => dataset.label), ["Home goals", "Away goals"]);
  assert.deepEqual(
    model.goalsChart.datasets.map((dataset) => dataset.backgroundColor),
    ["#2563a6", "#28704a"],
  );
  assert.deepEqual(model.goalsChart.datasets.map((dataset) => dataset.data), [[0, 2, 1], [0, 1, 1]]);
  assert.equal(
    model.goalsAccessibleDescription,
    "Matchday 1: Home goals 0, Away goals 0. Matchday 2: Home goals 2, Away goals 1. Unknown matchday: Home goals 1, Away goals 1.",
  );
  assert.equal(model.incompleteGoalMatches, 2);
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
    teamGoals: [], teamGoalsByMatchday: [],
  });
  assert.deepEqual(model.resultsChart.labels, []);
  assert.equal(model.resultsAccessibleDescription, "No completed match results are available.");
  assert.match(model.resultsSummary, /0 home wins, 0 draws, 0 away wins/);
  assert.deepEqual(model.goalsChart.labels, []);
  assert.deepEqual(model.goalsChart.datasets.map((dataset) => dataset.data), [[], []]);
  assert.equal(model.goalsAccessibleDescription, "No completed matchday goals with complete scores.");
});
