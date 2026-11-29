import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

test("highlights displayed player values accessibly and clears stale comparisons", async (t) => {
  const { page } = await openDashboard(t);
  let delayedId;
  let failId;
  let release;
  let seen;
  const gate = new Promise((resolve) => { release = resolve; });
  const requestSeen = new Promise((resolve) => { seen = resolve; });
  await page.route("**/api/v1/players/compare*", async (route) => {
    const url = new URL(route.request().url());
    const playerA = url.searchParams.get("playerAId");
    const playerB = url.searchParams.get("playerBId");
    if (playerB === delayedId) {
      seen();
      await gate;
    }
    if (playerB === failId) {
      return route.fulfill({ status: 503, json: { error: { code: "DATA_UNAVAILABLE", message: "Comparison unavailable" } } });
    }
    return route.fulfill({ json: { data: {
      playerA: { playerName: `Player ${playerA}` },
      playerB: { playerName: `Player ${playerB}` },
      metrics: [
        { label: "Goals", playerA: { rawValue: 4, percentile: 20 }, playerB: { rawValue: 2, percentile: 80 } },
        { label: "Zero", playerA: { rawValue: 0, percentile: 0 }, playerB: { rawValue: 1, percentile: 1 } },
        { label: "Equal raw", playerA: { rawValue: 3, percentile: 80 }, playerB: { rawValue: 3, percentile: 20 } },
        { label: "Rounded tie", playerA: { rawValue: 1.234, percentile: 44.44 }, playerB: { rawValue: 1.231, percentile: 44.43 } },
        { label: "Unavailable", playerA: { rawValue: null, percentile: null }, playerB: { rawValue: 8, percentile: 90 } },
      ],
    } } });
  });
  try {
    await page.getByRole("button", { name: "Player Comparison", exact: true }).click();
    const a = page.getByLabel("Choose Player A");
    const b = page.getByLabel("Choose Player B");
    await page.waitForFunction(() => document.querySelectorAll('#player-a-player-select option').length >= 5
      && document.querySelectorAll('#player-b-player-select option').length >= 5);
    const ids = await a.locator("option").evaluateAll((options) => options.map((option) => option.value).filter(Boolean));
    await a.selectOption(ids[0]);
    await b.selectOption(ids[1]);
    await page.locator("#player-comparison-raw-values table").waitFor();
    const raw = page.locator("#player-comparison-raw-values tbody tr");
    const percentiles = page.locator("#player-comparison-percentiles tbody tr");
    for (const [table, expected] of [[raw, [0, 1, -1, -1, -1]], [percentiles, [1, 1, 0, -1, -1]]]) {
      for (const [index, winner] of expected.entries()) {
        const cells = table.nth(index).locator("td");
        for (let side = 0; side < 2; side++) {
          const cell = cells.nth(side);
          assert.equal(await cell.locator(".greater-value-marker").count(), side === winner ? 1 : 0);
          if (side === winner) {
            assert.match(await cell.getAttribute("class"), /greater/);
            assert.match(await cell.innerText(), /[0-9]/);
            assert.match(await cell.getAttribute("aria-label"), /greater/i);
            assert.equal(await cell.evaluate((element) => getComputedStyle(element).backgroundColor), "rgb(220, 239, 220)");
            assert.match(await cell.locator(".greater-value-marker").evaluate((element) =>
              getComputedStyle(element, "::after").content), /▲/);
          } else {
            assert.equal(await cell.getAttribute("class"), null);
            assert.equal(await cell.getAttribute("aria-label"), null);
          }
        }
      }
    }
    assert.match(await raw.nth(0).locator("td").first().innerText(), /^4 \(20th percentile\)/);
    assert.equal(await percentiles.nth(0).locator("td").nth(1).innerText(), "80");
    assert.match(await raw.nth(2).locator("td").nth(0).innerText(), /^3 \(80th percentile\)/);
    assert.match(await raw.nth(2).locator("td").nth(1).innerText(), /^3 \(20th percentile\)/);
    assert.equal(await percentiles.nth(2).locator("td").nth(0).innerText(), "80");
    for (const viewport of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      await page.waitForFunction(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth, null, { timeout: 3000 });
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        width: document.documentElement.clientWidth,
        elements: [...document.querySelectorAll("*")]
          .filter((element) => element.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
          .slice(0, 10).map((element) => `${element.tagName}.${element.className}`),
      }));
      assert.ok(overflow.scrollWidth <= overflow.width, JSON.stringify(overflow));
    }

    delayedId = ids[2];
    failId = ids[3];
    await b.selectOption(delayedId);
    await requestSeen;
    assert.equal(await page.locator("#player-comparison-raw-values table").count(), 0);
    await b.selectOption(ids[1]);
    await page.locator("#player-comparison-raw-values table").waitFor();
    const current = await page.locator("#player-comparison-raw-values").innerText();
    release();
    await page.waitForTimeout(100);
    assert.equal(await page.locator("#player-comparison-raw-values").innerText(), current);
    await b.selectOption(failId);
    await page.getByText("Comparison unavailable", { exact: true }).waitFor();
    assert.equal(await page.locator("#player-comparison-raw-values table, #player-comparison-percentiles table").count(), 0);
  } finally {
    release();
  }
});
