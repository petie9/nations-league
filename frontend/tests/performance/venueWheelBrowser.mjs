import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

test("stadium selections load histories without a redundant popup action", async (t) => {
  const { page } = await openDashboard(t);
  const venues = [
    { venueId: 101, stadiumName: "First Stadium", city: "Test City", countryCode: "TST",
      latitude: 47.5, longitude: 19, locationPrecision: "approximate_city",
      homeMatchOutcomes: ["HOME_WIN"], groupCodes: ["A1"], participatingTeamIds: [] },
    { venueId: 102, stadiumName: "Second Stadium", city: "Test City", countryCode: "TST",
      latitude: 47.5, longitude: 19, locationPrecision: "approximate_city",
      homeMatchOutcomes: ["DRAW"], groupCodes: ["B1"], participatingTeamIds: [] },
  ];
  async function mockVenues(target) {
    await target.route("**/api/v1/venues", (route) => route.fulfill({ json: { data: venues } }));
    await target.route("**/api/v1/venues/*/matches?*", (route) => {
      const id = Number(new URL(route.request().url()).pathname.split("/")[4]);
      return route.fulfill({ json: { data: [{
        homeTeam: { teamName: id === 101 ? "First Home" : "Second Home" },
        awayTeam: { teamName: "Visitors" }, homeScore: 1, awayScore: 0,
        kickoffDate: "2026-10-10", attendance: null,
      }] } });
    });
  }
  async function assertSelection(target, id) {
    const stadium = venues.find((venue) => venue.venueId === id);
    const detail = target.locator(".venue-detail");
    await detail.getByText(`${id === 101 ? "First" : "Second"} Home 1–0 Visitors`).waitFor();
    assert.equal(await detail.locator("h3").textContent(), stadium.stadiumName);
    assert.doesNotMatch(await detail.innerText(), id === 101 ? /Second Home/ : /First Home/);
    const popup = target.locator(".leaflet-popup-content");
    await popup.waitFor();
    assert.equal(await popup.getByRole("button", { name: "View matches" }).count(), 0);
    for (const venue of venues) {
      const entry = popup.locator(".map-popup-venue").filter({ hasText: venue.stadiumName });
      assert.match(await entry.innerText(), /Test City, TST/);
      assert.match(await entry.innerText(), new RegExp(`Groups: ${venue.groupCodes[0]}`));
      assert.match(await entry.innerText(), /Home record:/);
    }
    assert.equal(await target.locator(".leaflet-popup-close-button").isVisible(), true);
    const popupBounds = await target.locator(".leaflet-popup").boundingBox();
    assert.ok(popupBounds.x >= 0 && popupBounds.x + popupBounds.width <= target.viewportSize().width + 1,
      `popup extends outside viewport: ${JSON.stringify(popupBounds)}`);
  }
  await mockVenues(page);
  await page.getByRole("button", { name: "Venues", exact: true }).click();
  await page.locator('.venue-map-marker[data-venue-id="102"]').click();
  await assertSelection(page, 102);
  await page.locator(".leaflet-popup-close-button").click();
  await page.locator('.venue-map-marker[data-venue-id="101"]').focus();
  await page.keyboard.press("Enter");
  await assertSelection(page, 101);
  await page.locator('.venue-select[data-venue-id="102"]').click();
  await assertSelection(page, 102);

  const context = await page.context().browser().newContext({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true,
  });
  t.after(() => context.close());
  const mobile = await context.newPage();
  await mobile.route("https://**", (route) => route.abort());
  await mockVenues(mobile);
  await mobile.goto(page.url());
  await mobile.getByRole("button", { name: "Open navigation" }).click();
  await mobile.getByRole("button", { name: "Venues", exact: true }).click();
  await mobile.locator('.venue-map-marker[data-venue-id="102"]').tap();
  await assertSelection(mobile, 102);
});

test("venue history retains loading, error, empty and stale-response handling", async (t) => {
  const { page } = await openDashboard(t);
  const venues = await page.evaluate(async () => (await (await fetch("/api/v1/venues")).json()).data);
  const [first, second] = venues;
  let releaseFirst;
  let firstRequested;
  const gate = new Promise((resolve) => { releaseFirst = resolve; });
  const requested = new Promise((resolve) => { firstRequested = resolve; });
  let emptySecond = false;
  await page.route("**/api/v1/venues/*/matches?*", async (route) => {
    const id = Number(new URL(route.request().url()).pathname.split("/")[4]);
    if (id === first.venueId) {
      firstRequested();
      await gate;
      return route.fulfill({ json: { data: [] } });
    }
    if (emptySecond) return route.fulfill({ json: { data: [] } });
    return route.fulfill({ status: 503, json: { error: { message: "History unavailable" } } });
  });
  try {
    await page.getByRole("button", { name: "Venues", exact: true }).click();
    await requested;
    await page.getByText("Loading completed match history…").waitFor();
    await page.locator(`.venue-select[data-venue-id="${second.venueId}"]`).click();
    const detail = page.locator(".venue-detail");
    await detail.getByText("History unavailable").waitFor();
    releaseFirst();
    await page.waitForTimeout(100);
    assert.equal(await detail.locator("h3").textContent(), second.stadiumName);
    assert.match(await detail.innerText(), /History unavailable/);
    emptySecond = true;
    await page.locator(`.venue-select[data-venue-id="${second.venueId}"]`).click();
    await detail.getByText("No completed matches are recorded for this venue.").waitFor();
  } finally {
    releaseFirst();
  }
});

test("wheel gestures over venue marker descendants zoom without scrolling the page", async (t) => {
  const { page } = await openDashboard(t);
  await page.getByRole("button", { name: "Venues", exact: true }).click();
  const marker = page.locator(".venue-map-marker").first();
  await marker.waitFor();
  const popupClose = page.locator(".leaflet-popup-close-button");
  if (await popupClose.count()) await popupClose.click();
  await marker.hover();
  const scrollY = await page.evaluate(() => window.scrollY);
  const tileZooms = () => page.locator(".leaflet-tile").evaluateAll((tiles) => tiles.map((tile) => {
    const match = tile.getAttribute("src")?.match(/\/(\d+)\/\d+\/\d+\.png/);
    return match ? Number(match[1]) : -1;
  }));
  const initialZoom = Math.max(...await tileZooms());
  await page.mouse.wheel(0, -600);
  await page.waitForTimeout(600);
  const zoomedIn = Math.max(...await tileZooms());
  assert.ok(zoomedIn > initialZoom, "wheel over marker should zoom the map");
  await marker.hover();
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(600);
  assert.ok(Math.max(...await tileZooms()) < zoomedIn, "trackpad-like gesture over marker should zoom out");
  assert.equal(await page.evaluate(() => window.scrollY), scrollY);
  await marker.click();
  await page.locator(".leaflet-popup-content").waitFor();
});

test("map wheel gestures do not scroll the page, including over map controls", async (t) => {
  const { page } = await openDashboard(t);
  await page.getByRole("button", { name: "Venues", exact: true }).click();
  const map = page.locator(".venue-map");
  await map.waitFor();
  await page.locator(".leaflet-control-attribution").waitFor();
  await page.locator(".venue-map-marker").first().click();
  const popup = page.locator(".leaflet-popup-content");
  await popup.waitFor();
  await page.evaluate(() => window.scrollTo(0, 100));
  await popup.hover();
  const before = await page.evaluate(() => window.scrollY);
  const initialTiles = await page.locator(".leaflet-tile").evaluateAll((tiles) => tiles.map((tile) => tile.getAttribute("src")));
  await page.mouse.wheel(0, -600);
  await page.waitForTimeout(500);
  const zoomedTiles = await page.locator(".leaflet-tile").evaluateAll((tiles) => tiles.map((tile) => tile.getAttribute("src")));
  assert.notDeepEqual(zoomedTiles, initialTiles);
  assert.equal(await page.evaluate(() => window.scrollY), before);
  await popup.hover();
  const popupScrollY = await page.evaluate(() => window.scrollY);
  for (let i = 0; i < 20; i++) {
    await page.mouse.wheel(0, i < 10 ? 300 : -300);
    await page.waitForTimeout(70);
  }
  assert.equal(await page.evaluate(() => window.scrollY), popupScrollY);
  await page.locator(".leaflet-popup-close-button").click();
  await map.hover({ position: { x: 100, y: 100 } });
  const mapScrollY = await page.evaluate(() => window.scrollY);
  for (const [direction, button] of [[-1, ".leaflet-control-zoom-in"], [1, ".leaflet-control-zoom-out"]]) {
    for (let i = 0; i < 20 && !(await page.locator(button).getAttribute("class")).includes("leaflet-disabled"); i++) {
      await page.locator(button).evaluate((element) => element.click());
      await page.waitForTimeout(350);
    }
    assert.match(await page.locator(button).getAttribute("class"), /leaflet-disabled/);
    for (let i = 0; i < 10; i++) {
      await page.mouse.wheel(0, direction * 12000);
      await page.waitForTimeout(100);
    }
    assert.equal(await page.evaluate(() => window.scrollY), mapScrollY);
  }
  await map.focus();
  await page.keyboard.press("+");
  await page.waitForTimeout(500);
  assert.doesNotMatch(await page.locator(".leaflet-control-zoom-out").getAttribute("class"), /leaflet-disabled/);
  await page.mouse.move(20, 550);
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(150);
  assert.ok(await page.evaluate(() => window.scrollY) > popupScrollY);
  await page.locator(".venue-select").first().click();
  assert.ok(await page.locator(".venue-detail").textContent());
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  assert.equal(await page.locator(".venue-map").count(), 0);
});
