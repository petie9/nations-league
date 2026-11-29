import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

async function chooseCountry(page, name) {
  await page.getByRole("combobox", { name: "Search for a country" }).fill(name);
  await page.getByRole("option", { name, exact: true }).click();
}

test("uses the Venues country picker for both result roles and clears selection", async (t) => {
  const { page } = await openDashboard(t);
  assert.equal(await page.getByRole("heading", { name: "Home and away results" }).count(), 0);
  assert.equal(await page.getByLabel("National team").count(), 0);
  await page.getByRole("button", { name: "Venues", exact: true }).click();
  const results = page.locator(".view-team-comparison");
  await results.getByRole("heading", { name: "Home and away results" }).waitFor();
  const assertNoRedundantText = async () => {
    assert.doesNotMatch(await results.innerText(), /Completed results by venue role\./);
    assert.doesNotMatch(await results.innerText(), /Select a country to see its home and away results\./);
  };
  await assertNoRedundantText();
  assert.equal(await page.getByRole("combobox", { name: "Search for a country" }).count(), 1);
  assert.equal(await results.getByLabel("National team").count(), 0);

  await chooseCountry(page, "Albania");
  await results.getByText("Albania · completed matches", { exact: true }).waitFor();
  await assertNoRedundantText();
  assert.equal(await results.locator(".team-role").count(), 2);

  await chooseCountry(page, "England");
  await results.getByText("England · completed matches", { exact: true }).waitFor();
  assert.doesNotMatch(await results.innerText(), /Albania/);
  const picker = page.getByRole("combobox", { name: "Search for a country" });
  await picker.fill("Eng");
  await page.waitForFunction(() => !document.querySelector(".view-team-comparison > .view-status").textContent);
  await assertNoRedundantText();
  assert.equal(await results.locator("canvas[data-chart-type=doughnut]").count(), 0);
  assert.equal(await results.locator(".team-result-overlay li").count(), 0);
  assert.equal(await results.locator("canvas[aria-description]").count(), 0);

  await chooseCountry(page, "England");
  await results.getByText("England · completed matches", { exact: true }).waitFor();
  await page.getByRole("button", { name: "Clear selection" }).click();
  await page.waitForFunction(() => !document.querySelector(".view-team-comparison > .view-status").textContent);
  await assertNoRedundantText();
  assert.equal(await results.locator("canvas[data-chart-type=doughnut]").count(), 0);
});

test("ignores delayed results after switching or clearing the selected country", async (t) => {
  const { page } = await openDashboard(t);
  const englandId = await page.evaluate(async () => {
    const rankings = await (await fetch("/api/v1/standings/rankings")).json();
    return rankings.data.groups.flatMap((group) => group.teams).find((team) => team.teamName === "England").teamId;
  });
  let release;
  let seen;
  const gate = new Promise((resolve) => { release = resolve; });
  const requestSeen = new Promise((resolve) => { seen = resolve; });
  await page.route(`**/api/v1/teams/${englandId}/results*`, async (route) => {
    seen();
    await gate;
    await route.continue();
  });
  try {
    await page.getByRole("button", { name: "Venues", exact: true }).click();
    await chooseCountry(page, "England");
    await requestSeen;
    await chooseCountry(page, "Albania");
    await page.getByText("Albania · completed matches", { exact: true }).waitFor();
    const currentResults = await page.locator(".team-result-charts").innerText();
    const currentDescriptions = await page.locator(".view-team-comparison canvas[aria-description]")
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-description")));
    assert.ok(currentDescriptions.length > 0);
    assert.ok(currentDescriptions.every((description) => description.startsWith("Albania ")));
    const delayed = page.waitForResponse((response) => response.url().includes(`/teams/${englandId}/results`));
    release();
    await (await delayed).finished();
    await page.waitForTimeout(100);
    assert.match(await page.locator(".view-team-comparison > .view-status").innerText(), /Albania/);
    assert.doesNotMatch(await page.locator(".view-team-comparison").innerText(), /England/);
    assert.equal(await page.locator(".team-result-charts").innerText(), currentResults);
    assert.deepEqual(await page.locator(".view-team-comparison canvas[aria-description]")
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-description"))), currentDescriptions);
  } finally {
    release();
  }
});

test("clears pending results on selection clear and navigation, and isolates errors", async (t) => {
  const { page } = await openDashboard(t);
  let release;
  let seen;
  const gate = new Promise((resolve) => { release = resolve; });
  const requestSeen = new Promise((resolve) => { seen = resolve; });
  await page.route("**/api/v1/teams/*/results*", async (route) => {
    seen();
    await gate;
    await route.continue();
  });

  try {
    await page.getByRole("button", { name: "Venues", exact: true }).click();
    await chooseCountry(page, "England");
    await requestSeen;
    await page.getByRole("button", { name: "Clear selection" }).click();
    await page.waitForFunction(() => !document.querySelector(".view-team-comparison > .view-status").textContent);
    const delayed = page.waitForResponse((response) => response.url().includes("/results"));
    release();
    await (await delayed).finished();
    await page.waitForTimeout(100);
    assert.equal(await page.locator(".team-result-summary").count(), 0);
    await page.unroute("**/api/v1/teams/*/results*");
    await page.route("**/api/v1/teams/*/results*", (route) => route.fulfill({
      status: 503, json: { error: { code: "DATA_UNAVAILABLE", message: "Results unavailable" } },
    }));
    await chooseCountry(page, "England");
    await page.getByText("Results unavailable", { exact: true }).waitFor();
    await page.locator(".travel-summary").waitFor();
    assert.equal(await page.locator(".team-result-summary").count(), 0);
    assert.equal(await page.locator(".team-result-overlay li").count(), 0);
    assert.equal(await page.locator(".view-team-comparison canvas[aria-description]").count(), 0);
    await page.getByRole("button", { name: "Overview", exact: true }).click();
    await page.locator(".view-overview").waitFor();
    assert.equal(await page.locator(".view-team-comparison").count(), 0);
  } finally {
    release();
  }
});

test("disposes a pending unfiltered result request on navigation", async (t) => {
  const { page } = await openDashboard(t);
  let release;
  let seen;
  const gate = new Promise((resolve) => { release = resolve; });
  const request = new Promise((resolve) => { seen = resolve; });
  await page.route("**/api/v1/teams/*/results*", async (route) => {
    seen();
    await gate;
    await route.continue();
  });
  try {
    await page.getByRole("button", { name: "Venues", exact: true }).click();
    await chooseCountry(page, "England");
    await request;
    await page.getByRole("button", { name: "Overview", exact: true }).click();
    await page.locator(".view-overview").waitFor();
    const late = page.waitForResponse((response) => response.url().includes("/results"));
    release();
    await (await late).finished();
    assert.equal(await page.locator(".view-team-comparison").count(), 0);
  } finally {
    release();
  }
});
