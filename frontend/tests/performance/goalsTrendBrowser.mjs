import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

test("shows overall goals with partial and unknown matchdays", async (t) => {
  const { page } = await openDashboard(t);
  await page.addInitScript(() => {
    window.__goalValueDraws = [];
    const fillText = CanvasRenderingContext2D.prototype.fillText;
    const clearRect = CanvasRenderingContext2D.prototype.clearRect;
    CanvasRenderingContext2D.prototype.clearRect = function (...args) {
      if (this.canvas.id === "overview-goals-chart") window.__goalValueDraws = [];
      return clearRect.apply(this, args);
    };
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y, ...args) {
      if (this.canvas.id === "overview-goals-chart" && this.font.startsWith("bold 12px")) window.__goalValueDraws.push(String(text));
      return fillText.call(this, text, x, y, ...args);
    };
  });
  await page.route("**/api/v1/overview", async (route) => {
    const response = await route.fetch();
    const payload = await response.json();
    payload.data.goalsByMatchday = [
      { matchday: 1, goals: 0, homeGoals: 0, awayGoals: 0, scoredMatches: 1, missingScoreMatches: 0 },
      { matchday: 2, goals: 3, homeGoals: 2, awayGoals: 1, scoredMatches: 1, missingScoreMatches: 1 },
      { matchday: 3, goals: null, homeGoals: null, awayGoals: null, scoredMatches: 0, missingScoreMatches: 1 },
      { matchday: null, goals: 2, homeGoals: 1, awayGoals: 1, scoredMatches: 1, missingScoreMatches: 0 },
    ];
    await route.fulfill({ response, json: payload });
  });
  await page.reload();
  await page.waitForFunction(() => window.__goalValueDraws.length >= 6);
  const drawn = await page.evaluate(() => window.__goalValueDraws);
  assert.equal(drawn.filter((value) => value === "0").length, 2);
  assert.equal(drawn.filter((value) => value === "2").length, 1);
  assert.equal(drawn.filter((value) => value === "1").length, 3);
  const description = await page.locator("#overview-goals-chart").getAttribute("aria-description");
  assert.match(description, /Matchday 1: Home goals 0, Away goals 0/i);
  assert.match(description, /Matchday 2: Home goals 2, Away goals 1/i);
  assert.match(description, /Unknown matchday: Home goals 1, Away goals 1/i);
  assert.match(await page.locator(".goals-note").innerText(), /2 incomplete.*excluded/i);
  assert.equal(await page.locator("#overview-goals-data table").count(), 0);
  await page.evaluate(() => {
    const canvas = document.querySelector("#overview-goals-chart");
    const remove = canvas.removeEventListener;
    window.removedGoalChartListeners = 0;
    canvas.removeEventListener = function (...args) {
      window.removedGoalChartListeners++;
      return remove.apply(this, args);
    };
  });
  await page.getByRole("button", { name: "Venues", exact: true }).click();
  await page.locator(".venue-map").waitFor();
  assert.ok(await page.evaluate(() => window.removedGoalChartListeners) > 0);
});

test("shows empty goal state and cleans up on navigation", async (t) => {
  const { page } = await openDashboard(t);
  await page.route("**/api/v1/overview", async (route) => {
    const response = await route.fetch();
    const payload = await response.json();
    payload.data.goalsByMatchday = [];
    await route.fulfill({ response, json: payload });
  });
  await page.reload();
  await page.getByText("No completed matchday goals with complete scores.").waitFor();
  assert.equal(await page.locator(".view-overview canvas[data-chart-type=bar]").count(), 0);
  await page.getByRole("button", { name: "Venues", exact: true }).click();
  await page.locator(".venue-map").waitFor();
  assert.equal(await page.locator("#overview-goals-chart").count(), 0);
});
