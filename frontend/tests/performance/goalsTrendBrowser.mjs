import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

test("shows filtered goals with partial and unknown matchdays and clears stale values", async (t) => {
  const { page } = await openDashboard(t);
  await page.evaluate(() => {
    window.__goalValueDraws = [];
    const originalFillText = CanvasRenderingContext2D.prototype.fillText;
    const originalClearRect = CanvasRenderingContext2D.prototype.clearRect;
    CanvasRenderingContext2D.prototype.clearRect = function (...args) {
      if (this.canvas.id === "overview-goals-chart") window.__goalValueDraws = [];
      return originalClearRect.apply(this, args);
    };
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y, ...args) {
      if (this.canvas.id === "overview-goals-chart" && this.font.startsWith("bold 12px")) {
        window.__goalValueDraws.push(String(text));
      }
      return originalFillText.call(this, text, x, y, ...args);
    };
  });
  await page.route("**/api/v1/overview?*", async (route) => {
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
  const form = page.getByRole("form", { name: "Filter tournament data" });
  await form.getByLabel("League").selectOption({ label: "League A" });
  await form.getByRole("button", { name: "Apply filters" }).click();
  await page.waitForFunction(() => window.__goalValueDraws.length >= 6);
  const drawnValues = await page.evaluate(() => window.__goalValueDraws);
  assert.equal(drawnValues.filter((value) => value === "0").length, 2);
  assert.equal(drawnValues.filter((value) => value === "2").length, 1);
  assert.equal(drawnValues.filter((value) => value === "1").length, 3);
  const canvas = page.locator("#overview-goals-chart");
  const description = await canvas.getAttribute("aria-description");
  assert.match(description, /Matchday 1: Home goals 0, Away goals 0/i);
  assert.match(description, /Matchday 2: Home goals 2, Away goals 1/i);
  assert.match(description, /Unknown matchday: Home goals 1, Away goals 1/i);
  assert.equal(await page.locator("#overview-goals-data table").count(), 0);
  assert.match(await page.locator(".goals-note").innerText(), /2 incomplete.*excluded/i);
  assert.equal(await page.locator(".view-overview canvas[data-chart-type=bar]").count(), 1);
  await page.unroute("**/api/v1/overview?*");
  await form.getByLabel("Matchday").fill("99");
  await form.getByRole("button", { name: "Apply filters" }).click();
  await page.getByText("No completed matchday goals with complete scores.").waitFor();
  assert.equal(await page.locator(".view-overview canvas[data-chart-type=bar]").count(), 0);
  assert.equal(await page.locator("#overview-goals-data table").count(), 0);
});

test("ignores an older filtered goal response and cleans up on navigation", async (t) => {
  const { page } = await openDashboard(t);
  await page.locator("#overview-goals-chart[aria-description]").waitFor();
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  await page.route("**/api/v1/overview?*", async (route) => {
    if (new URL(route.request().url()).searchParams.get("matchday") === "1") await gate;
    await route.continue();
  });
  try {
    const form = page.getByRole("form", { name: "Filter tournament data" });
    await form.getByLabel("Matchday").fill("1");
    const delayedRequest = page.waitForRequest((request) => new URL(request.url()).searchParams.get("matchday") === "1" && request.url().includes("/overview"));
    await form.getByRole("button", { name: "Apply filters" }).click();
    await delayedRequest;
    await form.getByLabel("Matchday").fill("2");
    const currentResponse = page.waitForResponse((response) => response.url().includes("/overview?") && new URL(response.url()).searchParams.get("matchday") === "2");
    await form.getByRole("button", { name: "Apply filters" }).click();
    await currentResponse;
    await page.waitForFunction(() => (
      document.querySelector("#overview-goals-chart")
        ?.getAttribute("aria-description")
        ?.includes("Matchday 2")
    ));
    const delayedResponse = page.waitForResponse((response) => response.url().includes("/overview?") && new URL(response.url()).searchParams.get("matchday") === "1");
    release();
    await (await delayedResponse).finished();
    await page.waitForTimeout(150);
    assert.doesNotMatch(
      await page.locator("#overview-goals-chart").getAttribute("aria-description"),
      /Matchday 1/,
    );
    await page.getByRole("button", { name: "Venues", exact: true }).click();
    await page.locator(".venue-map").waitFor();
    assert.equal(await page.locator("#overview-goals-chart").count(), 0);
  } finally {
    release();
  }
});
