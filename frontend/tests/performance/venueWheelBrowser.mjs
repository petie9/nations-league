import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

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
