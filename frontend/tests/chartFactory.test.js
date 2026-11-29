import assert from "node:assert/strict";
import test from "node:test";
import * as chartFactory from "../src/components/chartFactory.js";

const { createChartScales } = chartFactory;

test("stacks both axes for the home-away matchday bar chart", () => {
  const scales = createChartScales("bar", {
    stacked: true,
    xAxisTitle: "Matchday",
    yAxisTitle: "Goals",
    yAxisStepSize: 1,
  });

  assert.equal(scales.x.stacked, true);
  assert.equal(scales.x.title.text, "Matchday");
  assert.equal(scales.y.stacked, true);
  assert.equal(scales.y.title.text, "Goals");
  assert.equal(scales.y.ticks.stepSize, 1);
});

test("leaves other chart scales unchanged unless stacking is requested", () => {
  const scales = createChartScales("line", { yAxisTitle: "Matches" });
  assert.equal(scales.x, undefined);
  assert.equal(scales.y.stacked, undefined);
  assert.deepEqual(createChartScales("doughnut"), {});
});

test("draws visible values inside positive segments and zeros at the baseline", () => {
  const drawCalls = [];
  const context = {
    fillStyle: "",
    font: "",
    textAlign: "",
    textBaseline: "",
    save() {},
    restore() {},
    fillText(text, x, y) {
      drawCalls.push({ text, x, y, color: this.fillStyle });
    },
  };
  const chart = {
    ctx: context,
    chartArea: { top: 0, bottom: 100, left: 0, right: 100 },
    data: { datasets: [{ data: [3, 0, null] }] },
    getDatasetMeta: () => ({
      data: [
        { x: 20, y: 20, base: 60, height: 40 },
        { x: 50, y: 60, base: 60, height: 0 },
        { x: 80, y: 60, base: 60, height: 0 },
      ],
    }),
    isDatasetVisible: () => true,
  };

  assert.ok(chartFactory.segmentValueLabelsPlugin, "segment value label plugin is exported");
  chartFactory.segmentValueLabelsPlugin.afterDatasetsDraw(chart);

  assert.deepEqual(drawCalls, [
    { text: "3", x: 20, y: 40, color: "#fff" },
    { text: "0", x: 50, y: 92, color: "#20252b" },
  ]);
});
