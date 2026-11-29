import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

test("combines overview and team analysis while keeping filters independent", async (t) => {
  const { page } = await openDashboard(t);
  await page.locator("#team-results-data table").waitFor({ timeout: 3000 });
  assert.equal(await page.locator(".team-travel-content").count(), 0);
  assert.deepEqual(await page.locator(".primary-nav button").allTextContents(), ["Overview", "Venues", "Player Comparison"]);
  const tournament = page.getByRole("form", { name: "Filter tournament data" });
  const teamFilters = page.getByRole("form", { name: "Filter team results" });
  await tournament.getByLabel("League").selectOption({ label: "League A" });
  await Promise.all([
    page.waitForResponse((response) => response.url().includes("/api/v1/overview?league=")),
    tournament.getByRole("button", { name: "Apply filters" }).click(),
  ]);
  assert.equal(await teamFilters.getByLabel("League").inputValue(), "");
  const selector = page.getByLabel("National team");
  const options = await selector.locator("option").evaluateAll((nodes) => nodes.map((node) => node.value));
  await selector.selectOption(options[1]);
  const selected = await selector.locator("option:checked").textContent();
  await page.waitForFunction((name) => document.querySelector(".view-team-comparison > .view-status")?.textContent.includes(name), selected.split(" (")[0]);
  assert.equal(await tournament.getByLabel("League").inputValue(), "League A");
  await page.getByRole("button", { name: "Venues", exact: true }).click();
  await page.locator(".venue-map").waitFor();
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page.locator("#team-results-data table").waitFor();
});

test("cleans up charts immediately when leaving an overview with pending initial team requests", async (t) => {
  const { page } = await openDashboard(t);
  await page.locator("#team-results-data table").waitFor();
  let releaseResults;
  const resultsGate = new Promise((resolve) => { releaseResults = resolve; });
  await page.route("**/api/v1/teams/*/results*", async (route) => {
    await resultsGate;
    await route.continue();
  });
  try {
    await page.getByRole("button", { name: "Venues", exact: true }).click();
    await page.locator(".venue-map").waitFor();
    const pendingResults = page.waitForRequest((request) => request.url().includes("/results"));
    await page.getByRole("button", { name: "Overview", exact: true }).click();
    await pendingResults;
    await page.locator(".view-overview canvas[data-chart-type=line][aria-description]").waitFor();
    await page.evaluate(() => {
      const canvas = document.querySelector(".view-overview .chart-wrap canvas");
      window.removedChartListeners = 0;
      window.detachedCanvasContexts = 0;
      const remove = canvas.removeEventListener;
      canvas.removeEventListener = function (...args) {
        window.removedChartListeners++;
        return remove.apply(this, args);
      };
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (...args) {
        if (!this.isConnected) window.detachedCanvasContexts++;
        return getContext.apply(this, args);
      };
    });
    await page.getByRole("button", { name: "Player Comparison", exact: true }).click();
    assert.ok(await page.evaluate(() => window.removedChartListeners) > 0, "overview chart should be destroyed immediately");
    const resultsResponse = page.waitForResponse((response) => response.url().includes("/results"));
    releaseResults();
    const results = await resultsResponse;
    assert.equal(results.status(), 200);
    await results.finished();
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => window.detachedCanvasContexts), 0);
  } finally {
    releaseResults();
  }
});
