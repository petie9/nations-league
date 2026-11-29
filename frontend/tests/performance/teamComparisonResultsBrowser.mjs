import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

async function selectEngland(page) {
  await page.getByRole("button", { name: "Venues", exact: true }).click();
  await page.getByRole("combobox", { name: "Search for a country" }).fill("England");
  await page.getByRole("option", { name: "England", exact: true }).click();
  await page.getByText("England · completed matches", { exact: true }).waitFor();
}

async function assertRole(roleView, expected) {
  const unknown = expected.matchesPlayed - expected.wins - expected.draws - expected.losses;
  assert.match(await roleView.locator(".team-result-summary").innerText(), new RegExp(`${expected.matchesPlayed} completed matches`));
  assert.deepEqual(await roleView.locator(".team-result-counts li").allTextContents(), [
    `Wins: ${expected.wins}`,
    `Draws: ${expected.draws}`,
    `Losses: ${expected.losses}`,
    `Unknown: ${unknown}`,
  ]);
  if (expected.matchesPlayed > 0 && expected.wins + expected.draws + expected.losses > 0) {
    assert.equal(await roleView.locator(".team-doughnut-wrap .team-result-counts li").count(), 4);
    assert.equal(await roleView.locator(".team-result-counts").count(), 1);
    assert.equal(await roleView.locator(".team-result-overlay").isVisible(), true);
    const role = await roleView.locator("h3").innerText();
    assert.equal(await roleView.locator("canvas").getAttribute("aria-description"),
      `England ${role}: ${expected.matchesPlayed} completed matches. Wins: ${expected.wins}, Draws: ${expected.draws}, Losses: ${expected.losses}, Unknown: ${unknown}.`);
  }
}

test("shows exact home and away counts next to their charts without a results table", async (t) => {
  const { page } = await openDashboard(t);
  await selectEngland(page);
  const comparison = page.locator(".view-team-comparison");
  assert.equal(await comparison.locator("#team-results-data").count(), 0);
  assert.equal(await comparison.getByText("Home and away completed match results", { exact: true }).count(), 0);
  const teamId = await page.evaluate(async () => {
    const rankings = await (await fetch("/api/v1/standings/rankings")).json();
    return rankings.data.groups.flatMap((group) => group.teams).find((team) => team.teamName === "England").teamId;
  });
  const response = await page.evaluate(async (id) => (await fetch(`/api/v1/teams/${id}/results`)).json(), teamId);
  for (const [index, role] of ["home", "away"].entries()) {
    const roleView = comparison.locator(".team-role").nth(index);
    assert.equal(await roleView.getByRole("heading", { name: role === "home" ? "Home" : "Away", exact: true }).count(), 1);
    await assertRole(roleView, response.data[role]);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForFunction(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
  assert.ok(await comparison.locator(".team-result-counts").first().isVisible());
  assert.equal(await page.getByRole("form", { name: "Filter team results" }).count(), 0);
  assert.equal(await comparison.locator(".team-result-overlay[aria-hidden=true]").count(), 2);
});

test("keeps all result labels inside the doughnut during responsive resizing", async (t) => {
  const { page } = await openDashboard(t);
  await page.addInitScript(() => {
    const clearRect = CanvasRenderingContext2D.prototype.clearRect;
    const arc = CanvasRenderingContext2D.prototype.arc;
    const fillText = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.clearRect = function (...args) {
      if (this.canvas.dataset.chartType === "doughnut") this.canvas.drawnGeometry = { arcs: [], texts: [] };
      return clearRect.apply(this, args);
    };
    CanvasRenderingContext2D.prototype.arc = function (x, y, radius, start, end, ...args) {
      if (this.canvas.drawnGeometry) {
        const m = this.getTransform();
        const scale = window.devicePixelRatio;
        this.canvas.drawnGeometry.arcs.push({
          x: (m.a * x + m.c * y + m.e) / scale,
          y: (m.b * x + m.d * y + m.f) / scale,
          radius: radius * Math.hypot(m.a, m.b) / scale,
          start, end,
        });
      }
      return arc.call(this, x, y, radius, start, end, ...args);
    };
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y, ...args) {
      if (this.canvas.drawnGeometry) {
        const m = this.getTransform();
        const metrics = this.measureText(text);
        const scale = window.devicePixelRatio;
        const points = [x - metrics.actualBoundingBoxLeft, x + metrics.actualBoundingBoxRight]
          .flatMap((px) => [y - metrics.actualBoundingBoxAscent, y + metrics.actualBoundingBoxDescent]
            .map((py) => ({ x: (m.a * px + m.c * py + m.e) / scale, y: (m.b * px + m.d * py + m.f) / scale })));
        this.canvas.drawnGeometry.texts.push({
          text, left: Math.min(...points.map((point) => point.x)), right: Math.max(...points.map((point) => point.x)),
          top: Math.min(...points.map((point) => point.y)), bottom: Math.max(...points.map((point) => point.y)),
        });
      }
      return fillText.call(this, text, x, y, ...args);
    };
  });
  await page.reload();
  await page.route("**/api/v1/teams/*/results*", (route) => route.fulfill({
    json: { data: {
      team: { teamName: "England" },
      home: { matchesPlayed: 1000005, wins: 1, draws: 0, losses: 1000000 },
      away: { matchesPlayed: 5, wins: 1, draws: 1, losses: 1 },
    } },
  }));
  await selectEngland(page);
  for (const viewport of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.waitForTimeout(300);
    const roles = page.locator(".view-team-comparison .team-role");
    await assertRole(roles.nth(0), { matchesPlayed: 1000005, wins: 1, draws: 0, losses: 1000000 });
    await assertRole(roles.nth(1), { matchesPlayed: 5, wins: 1, draws: 1, losses: 1 });
    for (const role of await roles.all()) {
      const geometry = await role.locator(".team-result-overlay").evaluate((overlay) => {
        const wrap = overlay.parentElement;
        const canvas = wrap.querySelector("canvas");
        const canvasRect = canvas.getBoundingClientRect();
        const outer = overlay.getBoundingClientRect();
        const arcs = canvas.drawnGeometry.arcs.filter((arc) => arc.radius > 20);
        const inner = arcs.reduce((smallest, arc) => arc.radius < smallest.radius ? arc : smallest);
        const x = canvasRect.left + inner.x;
        const y = canvasRect.top + inner.y;
        const radius = inner.radius;
        const labels = [...overlay.querySelectorAll("li")].map((item) => {
          const r = item.getBoundingClientRect();
          return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, scrollWidth: item.scrollWidth, width: item.clientWidth };
        });
        return { x, y, radius, outer: { left: outer.left, right: outer.right, top: outer.top, bottom: outer.bottom }, labels,
          texts: canvas.drawnGeometry.texts.map((text) => ({
            ...text, left: text.left + canvasRect.left, right: text.right + canvasRect.left,
            top: text.top + canvasRect.top, bottom: text.bottom + canvasRect.top,
          })),
          pointerEvents: getComputedStyle(overlay).pointerEvents };
      });
      assert.ok(geometry.radius > 0);
      assert.equal(geometry.pointerEvents, "none");
      assert.ok(Math.abs((geometry.outer.left + geometry.outer.right) / 2 - geometry.x) < 1, JSON.stringify(geometry));
      assert.ok(Math.abs((geometry.outer.top + geometry.outer.bottom) / 2 - geometry.y) < 1, JSON.stringify(geometry));
      assert.ok(geometry.texts.some((text) => text.text.includes("England:")));
      assert.ok(geometry.texts.some((text) => text.text === "Wins"));
      for (const [index, label] of geometry.labels.entries()) {
        assert.ok(label.scrollWidth <= label.width + 1, JSON.stringify(geometry));
        for (const x of [label.left, label.right]) for (const y of [label.top, label.bottom]) {
          assert.ok(Math.hypot(x - geometry.x, y - geometry.y) <= geometry.radius + 1, JSON.stringify(geometry));
        }
        if (index) assert.ok(geometry.labels[index - 1].bottom <= label.top + 1);
        for (const text of geometry.texts) {
          assert.ok(label.right <= text.left || text.right <= label.left || label.bottom <= text.top || text.bottom <= label.top,
            JSON.stringify({ label, text }));
        }
      }
    }
    const awayCanvas = roles.nth(1).locator("canvas");
    await awayCanvas.scrollIntoViewIfNeeded();
    const point = await awayCanvas.evaluate((canvas) => {
      const rect = canvas.getBoundingClientRect();
      const arcs = canvas.drawnGeometry.arcs.filter((arc) => arc.radius > 20);
      const outer = arcs.reduce((largest, arc) => arc.radius > largest.radius ? arc : largest);
      const inner = arcs.reduce((smallest, arc) => arc.radius < smallest.radius ? arc : smallest);
      const angle = (outer.start + outer.end) / 2;
      const radius = (outer.radius + inner.radius) / 2;
      return {
        centerIsCanvas: document.elementFromPoint(rect.left + inner.x, rect.top + inner.y) === canvas,
        x: rect.left + outer.x + Math.cos(angle) * radius,
        y: rect.top + outer.y + Math.sin(angle) * radius,
      };
    });
    assert.equal(point.centerIsCanvas, true);
    await page.mouse.move(point.x, point.y);
    await page.waitForFunction(() => [...document.querySelectorAll(".team-role canvas")]
      .some((canvas) => canvas.drawnGeometry?.texts.some((text) => text.text === "Away: 1")));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
  }
});

test("distinguishes no matches from unknown outcomes and retains accessible counts", async (t) => {
  const { page } = await openDashboard(t);
  await page.route("**/api/v1/teams/*/results*", (route) => route.fulfill({
    json: { data: {
      team: { teamName: "England" },
      home: { matchesPlayed: 0, wins: 0, draws: 0, losses: 0 },
      away: { matchesPlayed: 2, wins: 0, draws: 0, losses: 0 },
    } },
  }));
  await selectEngland(page);
  const roles = page.locator(".view-team-comparison .team-role");
  await assertRole(roles.nth(0), { matchesPlayed: 0, wins: 0, draws: 0, losses: 0 });
  await assertRole(roles.nth(1), { matchesPlayed: 2, wins: 0, draws: 0, losses: 0 });
  assert.match(await roles.nth(0).innerText(), /No completed home matches/i);
  assert.match(await roles.nth(1).innerText(), /unavailable/i);
  assert.equal(await roles.locator("canvas[data-chart-type=doughnut]").count(), 0);
});

test("includes unknown outcomes alongside classified results", async (t) => {
  const { page } = await openDashboard(t);
  await page.route("**/api/v1/teams/*/results*", (route) => route.fulfill({
    json: { data: {
      team: { teamName: "England" },
      home: { matchesPlayed: 3, wins: 1, draws: 1, losses: 0 },
      away: { matchesPlayed: 0, wins: 0, draws: 0, losses: 0 },
    } },
  }));
  await selectEngland(page);
  const home = page.locator(".view-team-comparison .team-role").first();
  await assertRole(home, { matchesPlayed: 3, wins: 1, draws: 1, losses: 0 });
  assert.match(await home.locator("canvas").getAttribute("aria-description"), /Unknown: 1/);
});

test("shows scored matches with unknown outcomes as unknown in both roles", async (t) => {
  const { page, database } = await openDashboard(t);
  const england = database.prepare("SELECT team_id FROM teams WHERE team_name = ?").get("England").team_id;
  const other = database.prepare("SELECT team_id FROM teams WHERE team_name = ?").get("Albania").team_id;
  const id = database.prepare("SELECT MAX(match_id) AS id FROM matches").get().id;
  database.prepare("DELETE FROM matches WHERE home_team_id = ? OR away_team_id = ?").run(england, england);
  const insert = database.prepare(`
    INSERT INTO matches (match_id, status, kickoff_date, league_name, home_team_id, away_team_id,
      home_score, away_score, result) VALUES (?, 'FINISHED', '2026-10-10', 'League A', ?, ?, ?, ?, NULL)
  `);
  insert.run(id + 1, england, other, 2, 0);
  insert.run(id + 2, other, england, 1, 1);
  await selectEngland(page);
  const roles = page.locator(".view-team-comparison .team-role");
  await assertRole(roles.nth(0), { matchesPlayed: 1, wins: 0, draws: 0, losses: 0 });
  await assertRole(roles.nth(1), { matchesPlayed: 1, wins: 0, draws: 0, losses: 0 });
});

test("includes all completed matches including unknown group and matchday", async (t) => {
  const { page, database } = await openDashboard(t);
  const england = database.prepare("SELECT team_id FROM teams WHERE team_name = ?").get("England").team_id;
  const other = database.prepare("SELECT team_id FROM teams WHERE team_name = ?").get("Albania").team_id;
  let id = database.prepare("SELECT MAX(match_id) AS id FROM matches").get().id;
  database.prepare("DELETE FROM matches WHERE home_team_id = ? OR away_team_id = ?").run(england, england);
  const add = database.prepare(`
    INSERT INTO matches (match_id, status, kickoff_date, league_name, group_name, matchday,
      home_team_id, away_team_id, home_score, away_score, result)
    VALUES (?, ?, '2026-10-10', 'League A', ?, ?, ?, ?, ?, ?, ?)
  `);
  add.run(++id, "FINISHED", "Group A", null, england, other, 2, 0, "HOME_WIN");
  add.run(++id, "FINISHED", null, 2, england, other, 0, 1, "AWAY_WIN");
  add.run(++id, "FINISHED", "Group B", null, other, england, 1, 1, "DRAW");
  add.run(++id, "UPCOMING", "Group B", 3, other, england, null, null, null);
  await selectEngland(page);
  const roles = page.locator(".view-team-comparison .team-role");
  await assertRole(roles.nth(0), { matchesPlayed: 2, wins: 1, draws: 0, losses: 1 });
  await assertRole(roles.nth(1), { matchesPlayed: 1, wins: 0, draws: 1, losses: 0 });
  assert.equal(await page.getByRole("form", { name: "Filter team results" }).count(), 0);
});
