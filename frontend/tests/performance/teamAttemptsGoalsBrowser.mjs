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
  const point = page.locator(`.attempts-goals-point[data-team-ids~="${teamId}"]`);
  await point.scrollIntoViewIfNeeded();
  return point.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return { x: (rect.left + rect.right) / 2, y: (rect.top + rect.bottom) / 2 };
  });
}

test("uses understated dark-green shared markers without the pictured texts", async (t) => {
  const { page } = await openDashboard(t);
  for (const excludedTeams of [0, 2]) {
    await page.route("**/api/v1/overview/team-attempts-goals", (route) => route.fulfill({
      json: { data: { ...snapshot, excludedTeams } },
    }));
    await page.reload();
    const panel = page.locator(".attempts-goals-panel");
    const shared = panel.locator('.attempts-goals-point[data-team-ids="1 2"]');
    const single = panel.locator('.attempts-goals-point[data-team-ids="3"]');
    await shared.waitFor();
    for (const width of [1200, 390]) {
      await page.setViewportSize({ width, height: 844 });
      const style = await Promise.all([shared, single].map((point) => point.evaluate((element) => {
        const computed = getComputedStyle(element);
        return { fill: computed.fill, radius: computed.r, stroke: computed.stroke, strokeWidth: computed.strokeWidth };
      })));
      assert.equal(style[0].fill, "rgb(20, 83, 45)");
      assert.notEqual(style[0].fill, style[1].fill);
      assert.equal(style[0].radius, style[1].radius);
      assert.equal(style[0].stroke, style[1].stroke);
      assert.equal(style[0].strokeWidth, style[1].strokeWidth);
      assert.equal(await panel.locator(".attempts-goals-shared-center, .scatter-legend, .scatter-count").count(), 0);
      const text = await panel.innerText();
      assert.doesNotMatch(text, /Current tournament team-statistics snapshot|One team|Center dot/i);
      if (excludedTeams) assert.match(text, /2 teams excluded/);
      else assert.doesNotMatch(text, /teams excluded/);
    }
    await page.unroute("**/api/v1/overview/team-attempts-goals");
  }
});

test("shows compact dismissible details for nearby teams without a chooser", async (t) => {
  const { page } = await openDashboard(t);
  const teams = [19.98, 19.99, 20].map((attempts, index) => ({
    team: { teamId: index + 1, teamName: ["Left", "Middle", "Right"][index], teamCode: `T${index}` },
    attempts, goals: 10,
  }));
  const context = await page.context().browser().newContext({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true,
  });
  t.after(() => context.close());
  const mobile = await context.newPage();
  for (const current of [page, mobile]) {
    await current.route("https://**", (route) => route.abort());
    await current.route("**/api/v1/overview/team-attempts-goals", (route) => route.fulfill({
      json: { data: { ...snapshot, teams } },
    }));
    await current.goto(page.url());
    const details = current.locator(".attempts-goals-details");
    const point = await pointLocation(current, 2);
    assert.equal(await details.isVisible(), false);
    if (current === mobile) await current.touchscreen.tap(point.x, point.y);
    else await current.mouse.move(point.x, point.y);
    assert.equal(await details.isVisible(), true);
    const text = await details.innerText();
    for (const team of teams) assert.ok(text.includes(`${team.team.teamName}: ${team.attempts} attempts, 10 goals`));
    assert.doesNotMatch(text, /nearby positions/i);
    assert.equal(await details.getByRole("button").count(), 0);
    assert.equal(await details.evaluate((element) => getComputedStyle(element).position), "absolute");
    assert.equal(await current.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
    await current.locator('.attempts-goals-target[data-team-ids="2"]').focus();
    assert.match(await details.innerText(), /Middle: 19.99 attempts, 10 goals/);
    await current.keyboard.press("Escape");
    assert.equal(await details.isVisible(), false);
    if (current === mobile) {
      await current.touchscreen.tap(point.x, point.y);
      await current.touchscreen.tap(10, 10);
    } else {
      await current.mouse.move(10, 10);
    }
    assert.equal(await details.isVisible(), false);
  }
});

test("keeps blank space inert and focus local on desktop and mobile", async (t) => {
  const { page } = await openDashboard(t);
  const context = await page.context().browser().newContext({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true,
  });
  t.after(() => context.close());
  const mobile = await context.newPage();
  for (const current of [page, mobile]) {
    await current.route("https://**", (route) => route.abort());
    await current.route("**/api/v1/overview/team-attempts-goals", (route) => route.fulfill({ json: { data: snapshot } }));
    await current.goto(page.url());
    const point = current.locator('.attempts-goals-point[data-team-ids="3"]');
    const target = current.locator('.attempts-goals-target[data-team-ids="3"]');
    await target.focus();
    assert.match(await current.locator(".attempts-goals-details").innerText(), /Gamma: 20 attempts, 10 goals/);
    const focus = await target.evaluate((element) => ({
      stroke: getComputedStyle(element).stroke,
    }));
    assert.equal(focus.stroke, "none");
    const ring = current.locator(".attempts-goals-focus-ring");
    assert.equal(await ring.isVisible(), true);
    assert.equal(await ring.getAttribute("cx"), await point.getAttribute("cx"));
    assert.equal(await ring.getAttribute("cy"), await point.getAttribute("cy"));
    const blank = await current.locator(".attempts-goals-svg").evaluate((svg) => {
      const rect = svg.getBoundingClientRect();
      const points = [...svg.querySelectorAll(".attempts-goals-point")].map((point) => point.getBoundingClientRect());
      for (let y = rect.top + 10; y < rect.bottom - 10; y += 10) {
        for (let x = rect.left + 10; x < rect.right - 10; x += 10) {
          if (points.every((p) => Math.hypot(x - (p.left + p.right) / 2, y - (p.top + p.bottom) / 2) > 40)) return { x, y };
        }
      }
      throw new Error("No suitable blank chart space");
    });
    if (current === mobile) await current.touchscreen.tap(blank.x, blank.y);
    else await current.mouse.click(blank.x, blank.y);
    assert.equal(await current.locator(".attempts-goals-details").isVisible(), false);
    assert.equal(await current.locator(".attempts-goals-target:focus").count(), 0);
    assert.equal(await point.count(), 1);
  }
});

test("keeps every hit region within 24 screen pixels of its marker", async (t) => {
  const { page } = await openDashboard(t);
  for (const width of [2000, 1200, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.locator(".attempts-goals-point").first().waitFor();
    const excess = await page.locator(".attempts-goals-svg").evaluate((svg) => {
      const matrix = svg.getScreenCTM();
      const scale = Math.hypot(matrix.a, matrix.b);
      return [...svg.querySelectorAll(".attempts-goals-target")].flatMap((target) => {
        const ids = target.dataset.teamIds.replaceAll(",", " ");
        const marker = [...svg.querySelectorAll(".attempts-goals-point")].find((point) => point.dataset.teamIds === ids);
        const radius = parseFloat(getComputedStyle(marker).r);
        const x = Number(marker.getAttribute("cx"));
        const y = Number(marker.getAttribute("cy"));
        return [...target.points].filter((vertex) => (Math.hypot(vertex.x - x, vertex.y - y) - radius) * scale > 24.01)
          .map(() => ids);
      });
    });
    assert.deepEqual(excess, [], `hit regions exceed 24 pixels at ${width}px`);
  }
});

test("exposes three extremely close distinct positions without a chooser", async (t) => {
  const { page } = await openDashboard(t);
  const teams = [19.98, 19.99, 20].map((attempts, index) => ({
    team: { teamId: index + 1, teamName: ["Left", "Middle", "Right"][index], teamCode: `T${index}` },
    attempts, goals: 10,
  }));
  const context = await page.context().browser().newContext({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true,
  });
  t.after(() => context.close());
  const mobile = await context.newPage();
  for (const current of [page, mobile]) {
    await current.route("https://**", (route) => route.abort());
    await current.route("**/api/v1/overview/team-attempts-goals", (route) => route.fulfill({
      json: { data: { ...snapshot, teams } },
    }));
    await current.goto(page.url());
    const xs = await current.locator(".attempts-goals-point").evaluateAll((points) => (
      points.map((point) => point.getAttribute("cx"))
    ));
    assert.equal(new Set(xs).size, 3);
    for (const [index, team] of teams.entries()) {
      const point = await pointLocation(current, team.team.teamId);
      if (current === mobile) await current.touchscreen.tap(point.x, point.y);
      else await current.mouse.move(point.x, point.y);
      const details = current.locator(".attempts-goals-details");
      for (const candidate of teams) {
        assert.match(await details.innerText(), new RegExp(`${candidate.team.teamName}: ${candidate.attempts} attempts, 10 goals`));
      }
      assert.equal(await details.getByRole("button").count(), 0);
      const focused = current.locator(`.attempts-goals-target[data-team-ids="${index + 1}"]`);
      await focused.evaluate((element) => element.blur());
      await focused.focus();
      assert.deepEqual(await details.locator("li").allTextContents(), [`${team.team.teamName}: ${team.attempts} attempts, 10 goals`]);
      const marker = current.locator(`.attempts-goals-point[data-team-ids="${index + 1}"]`);
      const ring = current.locator(".attempts-goals-focus-ring");
      assert.equal(await ring.isVisible(), true);
      assert.equal(await ring.getAttribute("cx"), await marker.getAttribute("cx"));
    }
  }
});

test("keeps long shared details scrollable within the mobile chart", async (t) => {
  const { page } = await openDashboard(t);
  const teams = Array.from({ length: 12 }, (_, index) => ({
    team: { teamId: index + 1, teamName: `Team ${index} with a particularly long name`, teamCode: `T${index}` },
    attempts: 20, goals: 10,
  }));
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
  const point = await pointLocation(mobile, 1);
  await mobile.touchscreen.tap(point.x, point.y);
  const details = mobile.locator(".attempts-goals-details");
  assert.equal(await details.locator("li").count(), 12);
  const scroll = await details.evaluate((element) => {
    const host = element.parentElement.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    return {
      x: (rect.left + rect.right) / 2, startY: rect.bottom - 15, endY: rect.top + 15,
      clientHeight: element.clientHeight, scrollHeight: element.scrollHeight,
      inside: rect.left >= host.left && rect.right <= host.right && rect.top >= host.top && rect.bottom <= host.bottom,
    };
  });
  assert.equal(scroll.inside, true);
  assert.ok(scroll.scrollHeight > scroll.clientHeight);
  const cdp = await context.newCDPSession(mobile);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: scroll.x, y: scroll.startY }] });
  for (let step = 1; step <= 8; step++) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove", touchPoints: [{ x: scroll.x, y: scroll.startY + (scroll.endY - scroll.startY) * step / 8 }],
    });
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  assert.ok(await details.evaluate((element) => element.scrollTop) > 0);
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
});

test("places the plot last and distinguishes shared positions without numeric labels", async (t) => {
  const { page } = await openDashboard(t);
  const teams = [
    snapshot.teams[0],
    { ...snapshot.teams[1], attempts: 1e-20 },
    ...snapshot.teams.slice(2),
    { team: { teamId: 5, teamName: "Epsilon", teamCode: "EPS" }, attempts: 2e-20, goals: 0 },
    { team: { teamId: 6, teamName: "Nearby", teamCode: "NBY" }, attempts: 19.99, goals: 10 },
  ];
  const expectedShared = [
    "Alpha: 0 attempts, 0 goals",
    "Beta: 1e-20 attempts, 0 goals",
    "Epsilon: 2e-20 attempts, 0 goals",
  ];
  const nearbyTeams = [
    [3, "Gamma: 20 attempts, 10 goals"],
    [6, "Nearby: 19.99 attempts, 10 goals"],
  ];
  async function assertDetails(targetPage, expected) {
    assert.deepEqual(await targetPage.locator(".attempts-goals-details li").allTextContents(), expected);
  }
  await page.route("**/api/v1/overview/team-attempts-goals", (route) => route.fulfill({
    json: { data: { ...snapshot, teams } },
  }));
  await page.reload();
  const panel = page.locator(".attempts-goals-panel");
  await panel.locator(".attempts-goals-point").first().waitFor();
  assert.deepEqual(await page.locator(".view-overview > section.panel > h2").allTextContents(), [
    "Goals by team", "Goals by matchday", "Completed match results", "Goals and attempts by team",
  ]);
  assert.doesNotMatch(await panel.innerText(), /one team|multiple teams/i);
  assert.equal(await panel.locator(".scatter-count").count(), 0);
  const shared = panel.locator('.attempts-goals-point[data-team-ids="1 2 5"]');
  const single = panel.locator('.attempts-goals-point[data-team-ids="3"]');
  const nearby = panel.locator('.attempts-goals-point[data-team-ids="6"]');
  assert.equal(await shared.count(), 1);
  assert.equal(await single.count(), 1);
  assert.equal(await nearby.count(), 1);
  assert.notEqual(await single.getAttribute("cx"), await nearby.getAttribute("cx"));
  for (const width of [1200, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const styles = await Promise.all([shared, single].map((point) => point.evaluate((element) => {
      const style = getComputedStyle(element);
      return { fill: style.fill, stroke: style.stroke, strokeWidth: style.strokeWidth, radius: style.r };
    })));
    assert.notEqual(styles[0].fill, styles[1].fill);
    assert.equal(styles[0].stroke, styles[1].stroke);
    assert.equal(styles[0].strokeWidth, styles[1].strokeWidth);
    assert.equal(styles[0].radius, styles[1].radius);
    assert.equal(await panel.locator(".attempts-goals-shared-center, .scatter-legend").count(), 0);
  }
  await page.setViewportSize({ width: 1200, height: 844 });
  const target = panel.locator('.attempts-goals-target[data-team-ids="1,2,5"]');
  const accessibleName = await target.getAttribute("aria-label");
  assert.match(accessibleName, /Shared position, 3 teams/);
  for (const text of expectedShared) assert.ok(accessibleName.includes(text));
  const position = await pointLocation(page, 1);
  await page.mouse.move(position.x, position.y);
  await assertDetails(page, expectedShared);
  await target.focus();
  await assertDetails(page, expectedShared);
  for (const key of ["Enter", "Space"]) {
    await panel.locator('.attempts-goals-target[data-team-ids="3"]').dispatchEvent("pointerenter");
    await assertDetails(page, nearbyTeams.map(([, text]) => text));
    await page.keyboard.press(key);
    await assertDetails(page, expectedShared);
  }
  for (const [id, expected] of nearbyTeams) {
    const point = await pointLocation(page, id);
    await page.mouse.move(point.x, point.y);
    await assertDetails(page, nearbyTeams.map(([, text]) => text));
    await panel.locator(`.attempts-goals-target[data-team-ids="${id}"]`).focus();
    await assertDetails(page, [expected]);
    for (const key of ["Enter", "Space"]) {
      await target.dispatchEvent("pointerenter");
      await assertDetails(page, expectedShared);
      await page.keyboard.press(key);
      await assertDetails(page, [expected]);
    }
  }
  for (const width of [1200, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.waitForFunction(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
    assert.equal(await panel.locator(".scatter-legend").count(), 0);
  }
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
  await assertDetails(mobile, expectedShared);
  for (const [id] of nearbyTeams) {
    const point = await pointLocation(mobile, id);
    await mobile.touchscreen.tap(point.x, point.y);
    await assertDetails(mobile, nearbyTeams.map(([, text]) => text));
  }
});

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
  assert.doesNotMatch(await panel.innerText(), /Current tournament team-statistics snapshot/);
  assert.match(await panel.innerText(), /2 teams excluded/);
  assert.match(await panel.innerText(), /Attempts/);
  assert.match(await panel.innerText(), /Goals/);
  const points = await panel.locator(".attempts-goals-point").evaluateAll((nodes) => nodes.flatMap((node) => (
    node.dataset.teamIds.split(" ").map((id) => ({
      id: Number(id), x: Number(node.getAttribute("cx")), y: Number(node.getAttribute("cy")),
    }))
  )));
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
        const targetTeams = target?.dataset.teamIds?.split(",") || [];
        return !node.dataset.teamIds.split(" ").every((id) => targetTeams.includes(id));
      }).map((node) => node.dataset.teamIds));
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
  assert.equal(await page.locator(".attempts-goals-point").count(), 3);
});
