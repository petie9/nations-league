import assert from "node:assert/strict";
import test from "node:test";
import { createPlayerComparisonModel } from "../src/utils/playerComparison.js";

test("builds percentile radar and independent original-value chart series", () => {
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
  assert.deepEqual(model.percentileChart.labels, ["Goals", "Saves"]);
  assert.deepEqual(model.percentileChart.datasets.map((dataset) => dataset.data), [
    [80.5, null],
    [50, 90],
  ]);
  assert.deepEqual(model.rawCharts.map((chart) => chart.label), ["Goals", "Saves"]);
  assert.deepEqual(model.rawCharts.map((chart) => chart.chart.datasets.map((dataset) => dataset.data)), [
    [[4, 2]],
    [[null, 8]],
  ]);
  assert.equal(
    model.radarDescription,
    "Percentile profile for Player A and Player B. Goals: Player A 80.5/100, Player B 50/100. Saves: Player A not available, Player B 90/100.",
  );
  assert.equal(model.percentileDescription, model.radarDescription);
  assert.deepEqual(model.rawCharts.map((chart) => chart.accessibleDescription), [
    "Goals totals: Player A 4, Player B 2.",
    "Saves totals: Player A Not available, Player B 8.",
  ]);
});

test("keeps all original values in separate metric charts without converting missing values to zero", () => {
  const rows = [
    [0, 10],
    [1, 1],
    [3, 2],
    [56, 198],
    [1, 11],
    [null, 0],
  ];
  const model = createPlayerComparisonModel({
    playerA: { playerName: "A" },
    playerB: { playerName: "B" },
    metrics: rows.map(([rawA, rawB], index) => ({
      label: `Metric ${index}`,
      playerA: { rawValue: rawA, percentile: 50 },
      playerB: { rawValue: rawB, percentile: 50 },
    })),
  });
  assert.deepEqual(model.rawCharts.map((chart) => chart.chart.datasets[0].data), rows);
  assert.deepEqual(model.rawCharts[0].chart.labels, ["A", "B"]);
});
