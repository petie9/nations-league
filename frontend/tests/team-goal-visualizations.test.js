import assert from "node:assert/strict";
import test from "node:test";
import { createOverviewViewModel } from "../src/utils/overview.js";
import { createTeamGoalTrend } from "../src/utils/teamGoalTrends.js";

function createOverviewData(overrides = {}) {
  return {
    completedMatches: 1,
    upcomingFixtures: 0,
    goals: 7,
    homeWins: 1,
    draws: 0,
    awayWins: 0,
    averageGoalsPerMatch: 7,
    attendance: null,
    resultsByMatchday: [],
    goalsByMatchday: [],
    teamGoals: [
      { leagueName: "League A", team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 2 },
      { leagueName: "League B", team: { teamId: 1, teamName: "England", teamCode: "ENG" }, goals: 1 },
      { leagueName: "League A", team: { teamId: 2, teamName: "France", teamCode: "FRA" }, goals: 0 },
      { leagueName: "League C", team: { teamId: 3, teamName: "Spain", teamCode: "ESP" }, goals: 4 },
    ],
    teamGoalsByMatchday: [],
    ...overrides,
  };
}

test("builds flat team goal cells and retains zero-goal teams in accessible rows", () => {
  const model = createOverviewViewModel(createOverviewData());

  assert.deepEqual(model.teamGoalsChart.cells, [
    { teamId: 1, teamName: "England", teamCode: "ENG", goals: 3 },
    { teamId: 3, teamName: "Spain", teamCode: "ESP", goals: 4 },
  ]);
  assert.deepEqual(model.teamGoalsChart.dataRows, [
    { teamId: 1, teamName: "England", teamCode: "ENG", goals: 3 },
    { teamId: 2, teamName: "France", teamCode: "FRA", goals: 0 },
    { teamId: 3, teamName: "Spain", teamCode: "ESP", goals: 4 },
  ]);
  assert.equal(model.teamGoalsChart.accessibleDescription, "England: 3 goals. France: 0 goals. Spain: 4 goals.");
  assert.equal(model.teamGoalsChart.cells.some((team) => "leagueName" in team), false);
});

test("returns empty team-goal chart data when there are no eligible team totals", () => {
  const model = createOverviewViewModel(createOverviewData({ teamGoals: [] }));

  assert.deepEqual(model.teamGoalsChart.cells, []);
  assert.deepEqual(model.teamGoalsChart.dataRows, []);
  assert.equal(model.teamGoalsChart.accessibleDescription, "No completed team goals are available.");
});

const group = {
  leagueName: "League A",
  groupName: "Group A1",
  teams: [
    { teamId: 1, teamName: "England", teamCode: "ENG" },
    { teamId: 2, teamName: "France", teamCode: "FRA" },
    { teamId: 4, teamName: "Wales", teamCode: "WAL" },
  ],
};

test("builds selected-group matchday totals from its complete roster", () => {
  const trend = createTeamGoalTrend(group, [
    { matchday: 3, team: { teamId: 1 }, goals: 2 },
    { matchday: 1, team: { teamId: 1 }, goals: 1 },
    { matchday: 1, team: { teamId: 1 }, goals: 2 },
    { matchday: 3, team: { teamId: 2 }, goals: 4 },
    { matchday: null, team: { teamId: 1 }, goals: 2 },
    { matchday: 1, team: { teamId: 99 }, goals: 8 },
  ]);

  assert.equal(trend.leagueName, "League A");
  assert.equal(trend.groupName, "Group A1");
  assert.deepEqual(trend.matchdays, [1, 3]);
  assert.deepEqual(trend.teams.map((team) => team.teamId), [1, 2, 4]);
  assert.deepEqual(trend.points, [
    { matchday: 1, goals: [3, 0, 0] },
    { matchday: 3, goals: [2, 4, 0] },
  ]);
  assert.deepEqual(trend.dataRows.map((row) => ({
    teamId: row.teamId,
    matchdayGoals: row.matchdayGoals,
    unknownMatchdayGoals: row.unknownMatchdayGoals,
  })), [
    { teamId: 1, matchdayGoals: [{ matchday: 1, goals: 3 }, { matchday: 3, goals: 2 }], unknownMatchdayGoals: 2 },
    { teamId: 2, matchdayGoals: [{ matchday: 1, goals: 0 }, { matchday: 3, goals: 4 }], unknownMatchdayGoals: 0 },
    { teamId: 4, matchdayGoals: [{ matchday: 1, goals: 0 }, { matchday: 3, goals: 0 }], unknownMatchdayGoals: 0 },
  ]);
  assert.equal(trend.unknownMatchdayGoals, 2);
  assert.equal(trend.hasNumberedMatchdays, true);
  assert.equal(trend.hasScoredGoals, true);
});

test("keeps all group members when there are no numbered matchday goals", () => {
  const trend = createTeamGoalTrend(group, [
    { matchday: null, team: { teamId: 1 }, goals: 2 },
    { matchday: null, team: { teamId: 2 }, goals: 0 },
  ]);

  assert.deepEqual(trend.teams.map((team) => team.teamId), [1, 2, 4]);
  assert.deepEqual(trend.matchdays, []);
  assert.deepEqual(trend.points, []);
  assert.equal(trend.unknownMatchdayGoals, 2);
  assert.equal(trend.hasNumberedMatchdays, false);
  assert.equal(trend.hasScoredGoals, false);
});

test("creates zero values for group members missing from goal rows", () => {
  const trend = createTeamGoalTrend(group, [
    { matchday: 2, team: { teamId: 1 }, goals: 0 },
  ]);

  assert.deepEqual(trend.points, [{ matchday: 2, goals: [0, 0, 0] }]);
  assert.equal(trend.hasScoredGoals, false);
});
