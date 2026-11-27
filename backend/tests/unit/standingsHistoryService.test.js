import assert from "node:assert/strict";
import test from "node:test";
import { rankTeams } from "../../src/services/standingsHistoryService.js";

test("ranks by points, goal difference, goals scored, then team name", () => {
  const teams = [
    { teamId: 1, teamName: "Zulu", points: 6, goalDifference: 5, goalsFor: 8 },
    { teamId: 2, teamName: "Bravo", points: 6, goalDifference: 5, goalsFor: 9 },
    { teamId: 3, teamName: "Alpha", points: 6, goalDifference: 5, goalsFor: 9 },
    { teamId: 4, teamName: "Delta", points: 6, goalDifference: 6, goalsFor: 7 },
    { teamId: 5, teamName: "Echo", points: 7, goalDifference: 0, goalsFor: 0 },
    { teamId: 6, teamName: "Foxtrot", points: 0, goalDifference: 0, goalsFor: 0 },
  ];

  assert.deepEqual(
    rankTeams(teams).map(({ teamId, position }) => [teamId, position]),
    [[5, 1], [4, 2], [3, 3], [2, 4], [1, 5], [6, 6]],
  );
});
