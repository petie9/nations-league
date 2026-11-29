import assert from "node:assert/strict";
import test from "node:test";
import { createPlayerComparisonModel } from "../src/utils/playerComparison.js";

test("builds percentile radar series and a raw-value accessible table", () => {
  const model = createPlayerComparisonModel({
    playerA: { playerName: "Player A" },
    playerB: { playerName: "Player B" },
    metrics: [
      {
        key: "goals",
        label: "Goals",
        playerA: { rawValue: 4, percentile: 80.5 },
        playerB: { rawValue: 2, percentile: 50 },
      },
      {
        key: "saves",
        label: "Saves",
        playerA: { rawValue: null, percentile: null },
        playerB: { rawValue: 8, percentile: 90 },
      },
    ],
  });

  assert.deepEqual(model.chart.labels, ["Goals", "Saves"]);
  assert.deepEqual(model.chart.datasets.map((dataset) => dataset.data), [
    [80.5, null],
    [50, 90],
  ]);
  assert.deepEqual(model.rawRows.map((row) => [row.playerA, row.playerB]), [
    ["4 (80.5th percentile)", "2 (50th percentile)"],
    ["Not available", "8 (90th percentile)"],
  ]);
});

test("compares the numbers displayed in each table without inventing missing values", () => {
  const rows = [
    [4, 20, 2, 80, "playerA", "playerB"],
    [0, 0, 1, 1, "playerB", "playerB"],
    [3, 80, 3, 20, null, "playerA"],
    [1.234, 44.44, 1.231, 44.43, null, null],
    [1.005, 60, 1.004, 60, "playerA", null],
    [-1.005, 30, -1.004, 30, "playerB", null],
    [12345.6, 40, 10000, 50, "playerA", "playerB"],
    [null, null, 2, 10, null, null],
    [undefined, undefined, 2, 10, null, null],
    ["invalid", "invalid", 2, 10, null, null],
    [Infinity, Infinity, 2, 10, null, null],
  ];
  const model = createPlayerComparisonModel({
    playerA: { playerName: "A" },
    playerB: { playerName: "B" },
    metrics: rows.map(([rawA, percentileA, rawB, percentileB], index) => ({
      label: `Metric ${index}`,
      playerA: { rawValue: rawA, percentile: percentileA },
      playerB: { rawValue: rawB, percentile: percentileB },
    })),
  });
  assert.deepEqual(model.rawRows.map((row) => row.greater), rows.map((row) => row[4]));
  assert.deepEqual(model.percentileWinners, rows.map((row) => row[5]));
  assert.equal(model.rawRows[6].playerA, "12,345.6 (40th percentile)");
});
