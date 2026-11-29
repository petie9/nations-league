import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

test("shows filtered goals with partial and unknown matchdays and clears stale values", async (t) => {
  const { page } = await openDashboard(t);
  await page.route("**/api/v1/overview?*", async (route) => {
    const response = await route.fetch();
    const payload = await response.json();
    payload.data.goalsByMatchday = [
      { matchday: 1, goals: 0, scoredMatches: 1, missingScoreMatches: 0 },
      { matchday: 2, goals: 3, scoredMatches: 1, missingScoreMatches: 1 },
      { matchday: 3, goals: null, scoredMatches: 0, missingScoreMatches: 1 },
      { matchday: null, goals: 2, scoredMatches: 1, missingScoreMatches: 0 },
    ];
    await route.fulfill({ response, json: payload });
  });
  const form = page.getByRole("form", { name: "Filter tournament data" });
  await form.getByLabel("League").selectOption({ label: "League A" });
  await form.getByRole("button", { name: "Apply filters" }).click();
  await page.locator("#overview-goals-data summary").focus();
  await page.keyboard.press("Enter");
  await page.locator("#overview-goals-data table").waitFor();
  const rows = page.locator("#overview-goals-data table tr");
  assert.match(await rows.nth(1).innerText(), /Matchday 1\s+0\s+Complete/i);
  assert.match(await rows.nth(2).innerText(), /Matchday 2\s+3\s+Partial/i);
  assert.match(await rows.nth(3).innerText(), /Matchday 3\s+Not available\s+Unavailable/i);
  assert.match(await rows.nth(4).innerText(), /Unknown matchday\s+2\s+Complete/i);
  assert.equal(await page.locator("#overview-goals-data table").count(), 1);
  await page.unroute("**/api/v1/overview?*");
  await form.getByLabel("Matchday").fill("99");
  await form.getByRole("button", { name: "Apply filters" }).click();
  await page.getByText("No completed matchday goals.").waitFor();
  assert.equal(await page.locator("#overview-goals-data table").count(), 0);
});

test("ignores an older filtered goal response and cleans up on navigation", async (t) => {
  const { page } = await openDashboard(t);
  await page.locator("#overview-goals-data summary").waitFor();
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
    await page.locator("#overview-goals-data summary").click();
    await page.locator("#overview-goals-data").getByRole("rowheader", { name: "Matchday 2", exact: true }).waitFor();
    const delayedResponse = page.waitForResponse((response) => response.url().includes("/overview?") && new URL(response.url()).searchParams.get("matchday") === "1");
    release();
    await (await delayedResponse).finished();
    await page.waitForTimeout(150);
    assert.equal(await page.locator("#overview-goals-data").getByRole("rowheader", { name: "Matchday 1", exact: true }).count(), 0);
    await page.getByRole("button", { name: "Venues", exact: true }).click();
    await page.locator(".venue-map").waitFor();
    assert.equal(await page.locator("#overview-goals-data").count(), 0);
  } finally {
    release();
  }
});
