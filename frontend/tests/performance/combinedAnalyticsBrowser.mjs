import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

test("combines overview and team analysis while keeping filters independent", async (t) => {
  const { page } = await openDashboard(t);
  await page.locator("#team-results-data table").waitFor({ timeout: 3000 });
  await page.locator(".team-travel-content .travel-summary").waitFor();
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
  await page.waitForFunction((name) => document.querySelector(".travel-summary")?.textContent.includes(name), selected.split(" (")[0]);
  assert.equal(await tournament.getByLabel("League").inputValue(), "League A");
  assert.ok(await page.locator(".travel-table").count());
  await page.route("**/api/v1/teams/*/travel", async (route) => {
    if (route.request().url().includes(`/teams/${options[2]}/travel`)) {
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
    await route.continue();
  });
  const delayedRequest = page.waitForRequest((request) => request.url().includes(`/teams/${options[2]}/travel`));
  await selector.selectOption(options[2]);
  await delayedRequest;
  await selector.selectOption(options[3]);
  const latest = (await selector.locator("option:checked").textContent()).split(" (")[0];
  await page.waitForFunction((name) => document.querySelector(".travel-summary")?.textContent.includes(name), latest);
  await page.waitForTimeout(800);
  assert.match(await page.locator(".travel-summary").textContent(), new RegExp(latest));
  await page.getByRole("button", { name: "Venues", exact: true }).click();
  await page.locator(".venue-map").waitFor();
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page.locator("#team-results-data table").waitFor();
});

test("cleans up charts immediately when leaving an overview with pending initial team requests", async (t) => {
  const { page } = await openDashboard(t);
  await page.locator("#team-results-data table").waitFor();
  await page.locator(".travel-summary").waitFor();
  let releaseResults;
  let releaseTravel;
  const resultsGate = new Promise((resolve) => { releaseResults = resolve; });
  const travelGate = new Promise((resolve) => { releaseTravel = resolve; });
  await page.route("**/api/v1/teams/*/results*", async (route) => {
    await resultsGate;
    await route.continue();
  });
  await page.route("**/api/v1/teams/*/travel", async (route) => {
    await travelGate;
    await route.continue();
  });
  try {
    await page.getByRole("button", { name: "Venues", exact: true }).click();
    await page.locator(".venue-map").waitFor();
    const pendingResults = page.waitForRequest((request) => request.url().includes("/results"));
    const pendingTravel = page.waitForRequest((request) => request.url().includes("/travel"));
    await page.getByRole("button", { name: "Overview", exact: true }).click();
    await Promise.all([pendingResults, pendingTravel]);
    await page.locator("#overview-results-table table").waitFor();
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
    const travelResponse = page.waitForResponse((response) => response.url().includes("/travel"));
    releaseTravel();
    const travel = await travelResponse;
    assert.equal(travel.status(), 200);
    await travel.finished();
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => window.detachedCanvasContexts), 0);
  } finally {
    releaseResults();
    releaseTravel();
  }
});
