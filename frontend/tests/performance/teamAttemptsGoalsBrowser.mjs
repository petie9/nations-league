import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

const snapshot = {
  scope: "Current tournament team-statistics snapshot",
  teams: [
    { team: { teamId: 1, teamName: "Alpha", teamCode: "ALP" }, attempts: 0, goals: 0 },
    { team: { teamId: 2, teamName: "Beta", teamCode: "BET" }, attempts: 0, goals: 0 },
    { team: { teamId: 3, teamName: "Gamma", teamCode: "GAM" }, attempts: 20, goals: 10 },
    { team: { teamId: 4, teamName: "Delta", teamCode: "DEL" }, attempts: 5, goals: 8 },
  ],
  excludedTeams: 2,
};

async function pointLocation(page, teamId) {
  const point = page.locator(`.attempts-goals-point[data-team-id="${teamId}"]`);
  await point.scrollIntoViewIfNeeded();
  return point.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return { x: (rect.left + rect.right) / 2, y: (rect.top + rect.bottom) / 2 };
  });
}

test("exposes distinct values that project to the same point to pointer and touch", async (t) => {
  const { page } = await openDashboard(t);
  const teams = [
    { team: { teamId: 1, teamName: "Zero", teamCode: "ZER" }, attempts: 0, goals: 0 },
    { team: { teamId: 2, teamName: "Small", teamCode: "SML" }, attempts: 1e-20, goals: 0 },
    { team: { teamId: 3, teamName: "Maximum", teamCode: "MAX" }, attempts: 1, goals: 1 },
  ];
  await page.route("**/api/v1/overview/team-attempts-goals", (route) => route.fulfill({
    json: { data: { ...snapshot, teams } },
  }));
  await page.reload();
  const position = await pointLocation(page, 1);
  await page.mouse.move(position.x, position.y);
  const details = page.locator(".attempts-goals-details");
  assert.match(await details.innerText(), /Zero: 0 attempts, 0 goals/);
  assert.match(await details.innerText(), /Small: 1e-20 attempts, 0 goals/);
  const context = await page.context().browser().newContext({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true,
  });
  t.after(() => context.close());
  const mobile = await context.newPage();
  await mobile.route("https://**", (route) => route.abort());
  await mobile.route("**/api/v1/overview/team-attempts-goals", (route) => route.fulfill({
    json: { data: { ...snapshot, teams } },
  }));
  await mobile.goto(page.url());
  const touchPosition = await pointLocation(mobile, 1);
  await mobile.touchscreen.tap(touchPosition.x, touchPosition.y);
  assert.match(await mobile.locator(".attempts-goals-details").innerText(), /Zero: 0 attempts, 0 goals/);
  assert.match(await mobile.locator(".attempts-goals-details").innerText(), /Small: 1e-20 attempts, 0 goals/);
});

test("keeps all axis text visible for typical and large values", async (t) => {
  const { page } = await openDashboard(t);
  for (const maximum of [85, 123456789012345, Number.MAX_VALUE]) {
    await page.route("**/api/v1/overview/team-attempts-goals", (route) => route.fulfill({
      json: { data: { ...snapshot, teams: [
        { team: { teamId: 1, teamName: "Large", teamCode: "LRG" }, attempts: maximum, goals: maximum },
      ] } },
    }));
    await page.reload();
    await page.locator(".attempts-goals-point").waitFor();
    for (const width of [1200, 390]) {
      await page.setViewportSize({ width, height: 844 });
      const clipped = await page.locator(".attempts-goals-svg").evaluate((svg) => {
        const bounds = svg.getBoundingClientRect();
        return [...svg.querySelectorAll("text")].filter((text) => {
          const rect = text.getBoundingClientRect();
          return rect.left < bounds.left - 1 || rect.right > bounds.right + 1
            || rect.top < bounds.top - 1 || rect.bottom > bounds.bottom + 1;
        }).map((text) => text.textContent);
      });
      assert.deepEqual(clipped, [], `clipped labels at ${width}px for ${maximum}`);
      const fontSize = await page.locator(".attempts-goals-svg").evaluate((svg) => (
        parseFloat(getComputedStyle(svg).fontSize) * svg.getScreenCTM().a
      ));
      assert.ok(fontSize >= 12, `text is ${fontSize}px at ${width}px`);
      for (const axis of ["attempts", "goals"]) {
        const label = page.locator(`.attempts-goals-svg [aria-label="Maximum ${axis}: ${maximum}"]`);
        assert.equal(await label.count(), 1);
        const visible = await label.textContent();
        if (visible.startsWith("≈")) assert.notEqual(Number(visible.slice(1)), maximum);
        else assert.equal(Number(visible), maximum);
      }
      await page.waitForFunction(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
    }
    await page.unroute("**/api/v1/overview/team-attempts-goals");
  }
});

test("keyboard focus and activation replace previous details", async (t) => {
  const { page } = await openDashboard(t);
  await page.route("**/api/v1/overview/team-attempts-goals", (route) => route.fulfill({ json: { data: snapshot } }));
  await page.reload();
  const details = page.locator(".attempts-goals-details");
  const shared = page.locator('.attempts-goals-target[data-team-ids="1,2"]');
  const single = page.locator('.attempts-goals-target[data-team-ids="3"]');
  await single.focus();
  assert.match(await details.innerText(), /Gamma: 20 attempts, 10 goals/);
  await shared.focus();
  assert.match(await details.innerText(), /Alpha: 0 attempts, 0 goals[\s\S]*Beta: 0 attempts, 0 goals/);
  assert.doesNotMatch(await details.innerText(), /Gamma/);
  for (const key of ["Enter", "Space"]) {
    await single.dispatchEvent("pointerenter");
    assert.match(await details.innerText(), /Gamma/);
    await page.keyboard.press(key);
    assert.match(await details.innerText(), /Alpha: 0 attempts, 0 goals[\s\S]*Beta: 0 attempts, 0 goals/);
    assert.doesNotMatch(await details.innerText(), /Gamma/);
  }
  await single.focus();
  for (const key of ["Enter", "Space"]) {
    await shared.dispatchEvent("pointerenter");
    assert.match(await details.innerText(), /Alpha/);
    await page.keyboard.press(key);
    assert.match(await details.innerText(), /Gamma: 20 attempts, 10 goals/);
    assert.doesNotMatch(await details.innerText(), /Alpha/);
  }
});

test("plots exact points and exposes shared values on desktop and mobile", async (t) => {
  const { page } = await openDashboard(t);
  await page.route("**/api/v1/overview/team-attempts-goals", (route) => route.fulfill({ json: { data: snapshot } }));
  await page.reload();
  const panel = page.locator(".attempts-goals-panel");
  await panel.locator(".attempts-goals-point").first().waitFor();
  assert.match(await panel.innerText(), /Current tournament team-statistics snapshot/);
  assert.match(await panel.innerText(), /2 teams excluded/);
  assert.match(await panel.innerText(), /Attempts/);
  assert.match(await panel.innerText(), /Goals/);
  const points = await panel.locator(".attempts-goals-point").evaluateAll((nodes) => nodes.map((node) => ({
    id: Number(node.dataset.teamId), x: Number(node.getAttribute("cx")), y: Number(node.getAttribute("cy")),
  })));
  assert.equal(points.length, 4);
  assert.deepEqual({ x: points[0].x, y: points[0].y }, { x: points[1].x, y: points[1].y });
  const expected = [[72, 300], [72, 300], [680, 28], [224, 82.4]];
  for (const [index, point] of points.entries()) {
    assert.ok(Math.abs(point.x - expected[index][0]) < 0.00001);
    assert.ok(Math.abs(point.y - expected[index][1]) < 0.00001);
  }
  const target = panel.locator(".attempts-goals-target").first();
  assert.match(await target.getAttribute("aria-label"), /Alpha.*Beta/);
  for (const viewport of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    const point = await pointLocation(page, 1);
    await page.mouse.move(point.x, point.y);
    assert.match(await panel.locator(".attempts-goals-details").innerText(), /Alpha.*0 attempts.*0 goals/s);
    assert.match(await panel.locator(".attempts-goals-details").innerText(), /Beta.*0 attempts.*0 goals/s);
    await target.focus();
    await page.keyboard.press("Enter");
    await page.mouse.click(point.x, point.y);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
  }
});

test("supports touch and independent loading, failure, and navigation", async (t) => {
  const { page } = await openDashboard(t);
  const context = await page.context().browser().newContext({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true,
  });
  t.after(() => context.close());
  const mobile = await context.newPage();
  await mobile.route("https://**", (route) => route.abort());
  await mobile.route("**/api/v1/overview/team-attempts-goals", (route) => route.fulfill({ json: { data: snapshot } }));
  await mobile.goto(page.url());
  const panel = mobile.locator(".attempts-goals-panel");
  const point = await pointLocation(mobile, 1);
  await mobile.touchscreen.tap(point.x, point.y);
  assert.match(await panel.locator(".attempts-goals-details").innerText(), /Alpha.*Beta/s);
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);

  await mobile.unroute("**/api/v1/overview/team-attempts-goals");
  let release;
  let seen;
  const gate = new Promise((resolve) => { release = resolve; });
  const request = new Promise((resolve) => { seen = resolve; });
  await mobile.route("**/api/v1/overview/team-attempts-goals", async (route) => {
    seen();
    await gate;
    await route.fulfill({ json: { data: snapshot } });
  });
  try {
    await mobile.reload({ waitUntil: "domcontentloaded" });
    await request;
    await panel.getByText("Loading team statistics…").waitFor();
    await mobile.locator(".view-overview canvas[data-chart-type=line]").waitFor();
    assert.equal(await panel.locator(".attempts-goals-point").count(), 0);
    await mobile.getByRole("button", { name: "Open navigation" }).click();
    await mobile.getByRole("button", { name: "Venues", exact: true }).click();
    await mobile.locator(".view-venues").waitFor();
    release();
    await mobile.waitForTimeout(100);
    assert.equal(await mobile.locator(".attempts-goals-panel").count(), 0);
  } finally {
    release();
  }
});

test("every archive point has a reachable nearest target on desktop and mobile", async (t) => {
  const { page } = await openDashboard(t);
  await page.locator(".attempts-goals-point").first().waitFor();
  for (const width of [1200, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.locator(".attempts-goals-svg").scrollIntoViewIfNeeded();
    const missing = await page.locator(".attempts-goals-point").evaluateAll((nodes) => nodes
      .filter((node) => {
        const rect = node.getBoundingClientRect();
        const target = document.elementFromPoint((rect.left + rect.right) / 2, (rect.top + rect.bottom) / 2);
        return !target?.dataset.teamIds?.split(",").includes(node.dataset.teamId);
      }).map((node) => node.dataset.teamId));
    assert.deepEqual(missing, [], `unreachable points at ${width}px`);
  }
});

test("isolates empty and error states from existing overview charts", async (t) => {
  const { page } = await openDashboard(t);
  await page.route("**/api/v1/overview/team-attempts-goals", (route) => route.fulfill({
    json: { data: { ...snapshot, teams: [], excludedTeams: 3 } },
  }));
  await page.reload();
  await page.getByText("No eligible team statistics are available.", { exact: true }).waitFor();
  assert.match(await page.locator(".attempts-goals-panel").innerText(), /3 teams excluded/);
  assert.equal(await page.locator(".attempts-goals-point").count(), 0);
  await page.unroute("**/api/v1/overview/team-attempts-goals");
  await page.route("**/api/v1/overview/team-attempts-goals", (route) => route.fulfill({
    status: 503, json: { error: { code: "DATA_UNAVAILABLE", message: "Snapshot unavailable" } },
  }));
  await page.reload();
  await page.getByText("Snapshot unavailable", { exact: true }).waitFor();
  await page.locator(".view-overview canvas[data-chart-type=line]").waitFor();
  assert.equal(await page.locator(".attempts-goals-point").count(), 0);
  await page.unroute("**/api/v1/overview/team-attempts-goals");
  await page.route("**/api/v1/overview/team-attempts-goals", (route) => route.fulfill({ json: { data: snapshot } }));
  await page.route("**/api/v1/overview", (route) => route.fulfill({
    status: 503, json: { error: { code: "DATA_UNAVAILABLE", message: "Overview unavailable" } },
  }));
  await page.reload();
  await page.getByText("Overview unavailable", { exact: true }).waitFor();
  assert.equal(await page.locator(".attempts-goals-point").count(), 4);
});
