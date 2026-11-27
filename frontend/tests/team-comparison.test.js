import assert from "node:assert/strict";
import test from "node:test";
import { createTeamComparisonModel } from "../src/utils/teamComparison.js";

test("creates a single grouped home-away wins-draws-losses chart", () => {
  const model = createTeamComparisonModel({
    team: { teamName: "England" },
    home: { matchesPlayed: 2, wins: 1, draws: 1, losses: 0 },
    away: { matchesPlayed: 2, wins: 0, draws: 1, losses: 1 },
  });

  assert.deepEqual(model.resultsChart.labels, ["Wins", "Draws", "Losses"]);
  assert.deepEqual(model.resultsChart.datasets.map((dataset) => dataset.data), [
    [1, 1, 0],
    [0, 1, 1],
  ]);
  assert.equal(model.resultsChart.datasets.length, 2);
  assert.equal(model.goalsChart, undefined);
  assert.equal(model.metricRows, undefined);
});

test("identifies a home or away category with no completed matches", () => {
  const model = createTeamComparisonModel({
    team: { teamName: "England" },
    home: { matchesPlayed: 0, wins: 0, draws: 0, losses: 0 },
    away: { matchesPlayed: 0, wins: 0, draws: 0, losses: 0 },
  });

  assert.equal(model.homeStatus, "No completed home matches match the selected filters.");
  assert.equal(model.awayStatus, "No completed away matches match the selected filters.");
});
