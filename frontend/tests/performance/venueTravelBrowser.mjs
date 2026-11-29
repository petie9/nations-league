import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

async function chooseCountry(page, name) {
  const search = page.getByRole("combobox", { name: "Search for a country" });
  await search.fill(name);
  await page.getByRole("option", { name, exact: true }).click();
}

test("shows selectable map legs and accessible distances, including overlapping and zero legs", async (t) => {
  const { page, database } = await openDashboard(t);
  await page.route("**/api/v1/config", (route) => route.fulfill({
    json: { mapTileUrl: `${new URL(page.url()).origin}/fake-tiles/{z}/{x}/{y}.png` },
  }));
  await page.route("**/fake-tiles/**", (route) => route.fulfill({ status: 404, body: "Tile unavailable" }));
  const teamId = database.prepare("SELECT team_id FROM teams WHERE team_name = ?").get("Albania").team_id;
  const stop = (id, lat, lon) => ({ date: `2026-09-0${id}`, ordered: true, matches: [{
    matchId: id, kickoffDate: `2026-09-0${id}`, kickoffTime: null,
    venue: { venueId: id, stadiumName: `Ground ${id}`, city: "City", countryCode: "ALB",
      latitude: lat, longitude: lon, locationPrecision: "approximate_city" },
  }] });
  await page.route(`**/api/v1/teams/${teamId}/travel`, (route) => route.fulfill({
    json: { data: {
      team: { teamId, teamName: "Albania", teamCode: "ALB" }, scope: "all_completed_matches",
      distanceUnit: "km", coordinatePrecision: "approximate_city", completeness: "complete", totalKm: 222.4,
      blocks: [stop(1, 0, 0), stop(2, 0, 1), stop(3, 0, 0), stop(4, 0, 0)],
      legs: [
        { fromBlock: 0, toBlock: 1, status: "known", distanceKm: 111.2, reason: null },
        { fromBlock: 1, toBlock: 2, status: "known", distanceKm: 111.2, reason: null },
        { fromBlock: 2, toBlock: 3, status: "known", distanceKm: 0, reason: null },
      ],
    } },
  }));
  await page.getByRole("button", { name: "Venues", exact: true }).click();
  await chooseCountry(page, "Albania");
  await page.locator(".travel-summary").waitFor();
  await page.getByText(/Map tiles could not be loaded/).waitFor();
  await page.locator(".venue-detail .venue-match").first().waitFor();
  assert.match(await page.locator(".travel-summary").textContent(), /222\.4 km/);
  const markerLabels = await page.locator(".journey-stop").allTextContents();
  assert.equal(markerLabels.length, 4);
  assert.ok(markerLabels.every((label) => !/[0-9?]/.test(label)));
  assert.equal(await page.locator(".journey-path").count(), 2);
  assert.equal(await page.locator(".journey-zero").count(), 1);
  assert.equal(await page.locator(".travel-stops").count(), 0);
  await page.getByRole("button", { name: /leg 3/i }).click();
  assert.match(await page.locator(".travel-selected-leg").textContent(), /0\.0 km/);
  await page.locator(".team-travel-content summary").click();
  const finalLeg = page.locator(".travel-table tbody tr").last();
  assert.match(await finalLeg.innerText(), /Ground 3/);
  assert.match(await finalLeg.innerText(), /Ground 4/);
  assert.match(await finalLeg.innerText(), /0\.0 km/);
  assert.equal(await page.locator(".travel-table tbody tr").count(), 3);
  await page.getByRole("button", { name: "Clear selection" }).click();
  assert.equal(await page.locator(".journey-path").count(), 0);
  assert.equal(await page.locator(".travel-summary").count(), 0);
  await page.setViewportSize({ width: 390, height: 844 });
  await chooseCountry(page, "Albania");
  await page.locator(".travel-summary").waitFor();
  assert.ok(await page.locator(".travel-summary").isVisible());
});

test("clears a pending journey and ignores its response after leaving Venues", async (t) => {
  const { page, database } = await openDashboard(t);
  const teamId = database.prepare("SELECT team_id FROM teams WHERE team_name = ?").get("Albania").team_id;
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  await page.route(`**/api/v1/teams/${teamId}/travel`, async (route) => {
    await gate;
    await route.continue();
  });
  try {
    await page.getByRole("button", { name: "Venues", exact: true }).click();
    const request = page.waitForRequest((item) => item.url().includes(`/teams/${teamId}/travel`));
    await chooseCountry(page, "Albania");
    await request;
    await page.getByRole("button", { name: "Clear selection" }).click();
    assert.equal(await page.locator(".travel-summary").count(), 0);
    await page.getByRole("button", { name: "Player Comparison", exact: true }).click();
    const response = page.waitForResponse((item) => item.url().includes(`/teams/${teamId}/travel`));
    release();
    await (await response).finished();
    await page.waitForTimeout(150);
    assert.equal(await page.locator(".travel-summary, .journey-path").count(), 0);
  } finally {
    release();
  }
});

test("clears the previous journey on travel errors and navigation", async (t) => {
  const { page, database } = await openDashboard(t);
  const teamId = database.prepare("SELECT team_id FROM teams WHERE team_name = ?").get("England").team_id;
  await page.route(`**/api/v1/teams/${teamId}/travel`, (route) => route.fulfill({
    status: 503, json: { error: { code: "DATA_UNAVAILABLE", message: "Travel unavailable" } },
  }));
  await page.getByRole("button", { name: "Venues", exact: true }).click();
  await chooseCountry(page, "Albania");
  await page.locator(".travel-summary").waitFor();
  await chooseCountry(page, "England");
  await page.getByText("Travel unavailable", { exact: true }).waitFor();
  assert.equal(await page.locator(".travel-summary").count(), 0);
  assert.equal(await page.locator(".journey-path").count(), 0);
  assert.ok(await page.locator(".venue-select").count());
});

test("ignores delayed travel after changing country and ignores delayed map setup after navigation", async (t) => {
  const { page, database } = await openDashboard(t);
  const teamId = database.prepare("SELECT team_id FROM teams WHERE team_name = ?").get("Albania").team_id;
  let releaseTravel;
  const travelGate = new Promise((resolve) => { releaseTravel = resolve; });
  await page.route(`**/api/v1/teams/${teamId}/travel`, async (route) => {
    await travelGate;
    await route.continue();
  });
  try {
    await page.getByRole("button", { name: "Venues", exact: true }).click();
    const pending = page.waitForRequest((request) => request.url().includes(`/teams/${teamId}/travel`));
    await chooseCountry(page, "Albania");
    await pending;
    await chooseCountry(page, "England");
    await page.waitForFunction(() => document.querySelector(".travel-summary")?.textContent.includes("England"));
    const delayedResponse = page.waitForResponse((response) => response.url().includes(`/teams/${teamId}/travel`));
    releaseTravel();
    await (await delayedResponse).finished();
    await page.waitForTimeout(150);
    assert.match(await page.locator(".travel-summary").textContent(), /England/);
  } finally {
    releaseTravel();
  }

  await page.getByRole("button", { name: "Overview", exact: true }).click();
  let releaseVenues;
  const venuesGate = new Promise((resolve) => { releaseVenues = resolve; });
  await page.route("**/api/v1/venues", async (route) => {
    await venuesGate;
    await route.continue();
  });
  try {
    const pending = page.waitForRequest((request) => request.url().endsWith("/api/v1/venues"));
    await page.getByRole("button", { name: "Venues", exact: true }).click();
    await pending;
    await page.evaluate(() => { window.oldMapHost = document.querySelector(".venue-map"); });
    await page.getByRole("button", { name: "Player Comparison", exact: true }).click();
    const response = page.waitForResponse((item) => item.url().endsWith("/api/v1/venues"));
    releaseVenues();
    await (await response).finished();
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => window.oldMapHost.classList.contains("leaflet-container")), false);
  } finally {
    releaseVenues();
  }
});

test("shows all Ukraine and Hungary journey rows including the final zero leg", async (t) => {
  const { page } = await openDashboard(t);
  await page.getByRole("button", { name: "Venues", exact: true }).click();

  await chooseCountry(page, "Ukraine");
  await page.waitForFunction(() => document.querySelector(".travel-summary")?.textContent.includes("Ukraine"));
  await page.locator(".travel-details summary").click();
  let rows = page.locator(".travel-table tbody tr");
  assert.equal(await rows.count(), 3);
  assert.doesNotMatch(await page.locator(".travel-table").innerText(), /\[match \d+\]/);
  let lastCells = await rows.last().locator("td").allTextContents();
  assert.match(lastCells[0], /2026-10-02/);
  assert.match(lastCells[0], /Štadión Antona Malatinského/);
  assert.match(lastCells[1], /2026-10-05/);
  assert.match(lastCells[1], /Štadión Antona Malatinského/);
  assert.equal(lastCells[2], "0.0 km");

  await chooseCountry(page, "Hungary");
  await page.waitForFunction(() => document.querySelector(".travel-summary")?.textContent.includes("Hungary"));
  await page.locator(".travel-details summary").click();
  rows = page.locator(".travel-table tbody tr");
  assert.equal(await rows.count(), 3);
  assert.doesNotMatch(await page.locator(".travel-table").innerText(), /\[match \d+\]/);
  assert.deepEqual(
    await page.locator(".travel-table tbody tr td:nth-child(3)").allTextContents(),
    ["1902.4 km", "1902.4 km", "145.9 km"],
  );
});
