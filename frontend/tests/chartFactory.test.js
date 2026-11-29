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

test("supports a fixed percentile scale for horizontal grouped bars", () => {
  const scales = createChartScales("bar", {
    indexAxis: "y",
    xAxisMin: 0,
    xAxisMax: 100,
    xAxisStepSize: 25,
    xAxisTitle: "Percentile",
  });

  assert.equal(scales.x.min, 0);
  assert.equal(scales.x.max, 100);
  assert.equal(scales.x.ticks.stepSize, 25);
  assert.equal(scales.x.title.text, "Percentile");
  assert.equal(scales.y.min, undefined);
  assert.equal(scales.y.max, undefined);
});

test("labels values on horizontal bars without turning zero or missing into a bar", () => {
  const drawCalls = [];
  const context = {
    fillStyle: "",
    font: "",
    textAlign: "",
    textBaseline: "",
    save() {},
    restore() {},
    fillText(text, x, y) {
      drawCalls.push({ text, x, y, color: this.fillStyle, align: this.textAlign });
    },
  };
  const chart = {
    ctx: context,
    chartArea: { top: 0, bottom: 100, left: 0, right: 100 },
    options: { indexAxis: "y" },
    data: { datasets: [{ data: [75, 2, 0, null] }] },
    getDatasetMeta: () => ({
      data: [
        { x: 75, y: 10, base: 10 },
        { x: 12, y: 20, base: 10 },
        { x: 10, y: 30, base: 10 },
        { x: 20, y: 40, base: 10 },
      ],
    }),
    isDatasetVisible: () => true,
  };

  chartFactory.segmentValueLabelsPlugin.afterDatasetsDraw(chart);

  assert.deepEqual(drawCalls, [
    { text: "75", x: 42.5, y: 10, color: "#fff", align: "center" },
    { text: "2", x: 16, y: 20, color: "#20252b", align: "left" },
    { text: "0", x: 14, y: 30, color: "#20252b", align: "left" },
  ]);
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
