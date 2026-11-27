import assert from "node:assert/strict";
import test from "node:test";
import {
  createStandingsHistoryChartData,
  findStandingsGroup,
  getCountrySuggestions,
  getStandingsGroups,
} from "../src/utils/standings.js";

test("matches short and canonical group identifiers without a league filter", () => {
  const groups = getStandingsGroups([
    { leagueName: "League A", groupName: "Group A1" },
    { leagueName: "League A", groupName: "Group A1" },
    { leagueName: "League B", groupName: "Group B2" },
  ]);

  assert.equal(groups.length, 2);
  assert.equal(findStandingsGroup(groups, "A1"), groups[0]);
  assert.equal(findStandingsGroup(groups, " Group A1 "), groups[0]);
  assert.equal(findStandingsGroup(groups, "b2"), groups[1]);
  assert.equal(findStandingsGroup(groups, "Z9"), null);
  assert.equal(findStandingsGroup(groups, ""), null);
});

test("creates one rank series per team in matchday order", () => {
  const chart = createStandingsHistoryChartData({
    series: [
      {
        team: { teamName: "England" },
        matchdays: [{ matchday: 1, position: 1 }, { matchday: 2, position: 2 }],
      },
      {
        team: { teamName: "France" },
        matchdays: [{ matchday: 1, position: 2 }, { matchday: 2, position: 1 }],
      },
    ],
  });

  assert.deepEqual(chart.labels, ["Matchday 1", "Matchday 2"]);
  assert.deepEqual(chart.datasets.map((dataset) => [dataset.label, dataset.data]), [
    ["England", [1, 2]],
    ["France", [2, 1]],
  ]);
});

test("keeps a team with no played results in the ranked history series", () => {
  const chart = createStandingsHistoryChartData({
    matchdays: [1],
    series: [
      { team: { teamName: "England" }, matchdays: [{ matchday: 1, position: 1 }] },
      { team: { teamName: "France" }, matchdays: [{ matchday: 1, position: 2, played: 0 }] },
    ],
  });
  assert.deepEqual(chart.labels, ["Matchday 1"]);
  assert.deepEqual(chart.datasets[1].data, [2]);
});

test("keeps only available matchdays and does not invent a position for missing history", () => {
  const chart = createStandingsHistoryChartData({
    matchdays: [1, 3],
    series: [
      {
        team: { teamName: "England" },
        matchdays: [{ matchday: 1, position: 1 }, { matchday: 3, position: 2 }],
      },
      {
        team: { teamName: "France" },
        matchdays: [{ matchday: 3, position: 1 }],
      },
    ],
  });

  assert.deepEqual(chart.labels, ["Matchday 1", "Matchday 3"]);
  assert.deepEqual(chart.datasets.map((dataset) => dataset.data), [[1, 2], [null, 1]]);
});

test("produces an empty chart series when a group has no completed matchdays", () => {
  const chart = createStandingsHistoryChartData({
    matchdays: [],
    series: [
      { team: { teamName: "England" }, matchdays: [] },
      { team: { teamName: "France" }, matchdays: [] },
    ],
  });

  assert.deepEqual(chart.labels, []);
  assert.deepEqual(chart.datasets.map((dataset) => dataset.data), [[], []]);
});

test("returns all participating countries in stable order for an empty query", () => {
  const rankings = {
    groups: [
      {
        leagueName: "League B",
        groupName: "Group B1",
        teams: [{ teamId: 2, teamName: "France", teamCode: "FRA" }],
      },
      {
        leagueName: "League A",
        groupName: "Group A1",
        teams: [
          { teamId: 1, teamName: "England", teamCode: "ENG" },
          { teamId: 3, teamName: "Germany", teamCode: "GER" },
        ],
      },
    ],
  };

  assert.deepEqual(
    getCountrySuggestions(rankings, "").map(({ teamName }) => teamName),
    ["England", "France", "Germany"],
  );
  assert.deepEqual(
    getCountrySuggestions(rankings, "ER").map(({ teamName }) => teamName),
    ["Germany"],
  );
});
