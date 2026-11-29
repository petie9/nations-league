import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

function getRenderedLabelMetrics(svg) {
  function isPointInsidePolygon(point, polygon) {
    let winding = 0;
    for (let index = 0; index < polygon.length; index += 1) {
      const [x1, y1] = polygon[index];
      const [x2, y2] = polygon[(index + 1) % polygon.length];
      const cross = (x2 - x1) * (point[1] - y1) - (y2 - y1) * (point[0] - x1);
      if (Math.abs(cross) < 0.001) return false;
      const current = Math.sign(cross);
      if (winding && current !== winding) return false;
      winding = current;
    }
    return polygon.length >= 3;
  }

  const paths = [...svg.querySelectorAll(".team-goal-cell")];
  const labels = [...svg.querySelectorAll(".team-goal-cell-label")];
  const viewBox = svg.viewBox.baseVal;
  const oldCutoffCount = paths.filter((path) => (
    Number(path.dataset.area) >= viewBox.width * viewBox.height * 0.012
  )).length;
  const labelsFit = labels.every((label) => {
    const path = paths.find((cell) => cell.dataset.teamId === label.dataset.teamId);
    if (!path) return false;
    const polygon = [...path.getAttribute("d").matchAll(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g)]
      .map(([, x, y]) => [Number(x), Number(y)]);
    const bounds = label.getBBox();
    return [
      [bounds.x, bounds.y],
      [bounds.x + bounds.width, bounds.y],
      [bounds.x + bounds.width, bounds.y + bounds.height],
      [bounds.x, bounds.y + bounds.height],
    ].every((point) => isPointInsidePolygon(point, polygon));
  });
  return { labelCount: labels.length, oldCutoffCount, labelsFit, viewBoxWidth: viewBox.width };
}

test("renders more fitted team labels than the old area cutoff and recalculates on resize", async (t) => {
  const { page } = await openDashboard(t);
  const chart = page.locator("#overview-team-goals-chart");
  await chart.waitFor();
  await page.waitForFunction(() => document.querySelectorAll("#overview-team-goals-chart .team-goal-cell").length > 0);

  const desktop = await chart.evaluate(getRenderedLabelMetrics);
  assert.ok(desktop.labelCount > desktop.oldCutoffCount);
  assert.equal(desktop.labelsFit, true);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForFunction((previousWidth) => (
    document.querySelector("#overview-team-goals-chart")?.viewBox.baseVal.width !== previousWidth
  ), desktop.viewBoxWidth);
  const mobile = await chart.evaluate(getRenderedLabelMetrics);
  assert.equal(mobile.labelsFit, true);
  assert.ok(mobile.viewBoxWidth < desktop.viewBoxWidth);
});
