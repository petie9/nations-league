import assert from "node:assert/strict";
import test from "node:test";
import { createTeamComparisonModel } from "../src/utils/teamComparison.js";

test("provides separate role results and explicitly includes unclassified matches", () => {
  const model = createTeamComparisonModel({
    team: { teamName: "England" },
    home: { matchesPlayed: 3, wins: 1, draws: 1, losses: 0 },
    away: { matchesPlayed: 2, wins: 0, draws: 1, losses: 1 },
  });
  assert.deepEqual(model.roles.home.chart.datasets[0].data, [1, 1, 0, 1]);
  assert.deepEqual(model.roles.away.chart.datasets[0].data, [0, 1, 1]);
  assert.equal(model.roles.home.unknown, 1);
  assert.equal(model.roles.home.state, "ready");
  for (const role of Object.values(model.roles)) {
    assert.equal(role.wins + role.draws + role.losses + role.unknown, role.matchesPlayed);
  }
});

test("distinguishes no matches from matches with no classifiable results", () => {
  const model = createTeamComparisonModel({
    team: { teamName: "England" },
    home: { matchesPlayed: 0, wins: 0, draws: 0, losses: 0 },
    away: { matchesPlayed: 2, wins: 0, draws: 0, losses: 0 },
  });
  assert.equal(model.roles.home.state, "empty");
  assert.equal(model.roles.away.state, "unavailable");
  assert.equal(model.roles.away.unknown, 2);
  assert.equal(model.roles.home.unknown, 0);
  assert.equal(model.roles.away.wins + model.roles.away.draws + model.roles.away.losses + model.roles.away.unknown, 2);
});
