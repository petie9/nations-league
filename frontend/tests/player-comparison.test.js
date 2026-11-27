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
