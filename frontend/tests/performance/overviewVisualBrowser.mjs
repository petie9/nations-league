import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

test("renders overall overview charts without tournament or team filters", async (t) => {
  const { page, database } = await openDashboard(t);
  const nextId = database.prepare("SELECT COALESCE(MAX(match_id), 0) + 1 AS nextId FROM matches").get().nextId;
  const [home, away] = database.prepare("SELECT team_id FROM teams ORDER BY team_id LIMIT 2").all();
  database.prepare(`
    INSERT INTO matches (match_id, status, kickoff_date, matchday, league_name, group_name,
      home_team_id, away_team_id, home_score, away_score, result)
    VALUES (?, 'FINISHED', '2026-10-10', NULL, 'League A', 'Group A1', ?, ?, 0, 1, 'AWAY_WIN')
  `).run(nextId, home.team_id, away.team_id);
  await page.reload();
  await page.locator("#overview-team-goals-chart .team-goal-cell").first().waitFor();
  assert.equal(await page.getByRole("form", { name: "Filter tournament data" }).count(), 0);
  assert.equal(await page.getByRole("heading", { name: "Tournament filters", exact: true }).count(), 0);
  assert.equal(await page.getByRole("heading", { name: "Home and away results" }).count(), 0);
  const data = (await page.evaluate(async () => (await fetch("/api/v1/overview")).json())).data;
  const totals = new Map();
  for (const row of data.teamGoals) {
    totals.set(row.team.teamId, (totals.get(row.team.teamId) ?? 0) + row.goals);
  }
  const cells = await page.locator("#overview-team-goals-chart .team-goal-cell").evaluateAll((nodes) => nodes.map((node) => ({
    teamId: Number(node.dataset.teamId), goals: Number(node.dataset.goals), area: Number(node.dataset.area),
  })));
  assert.deepEqual(cells.map(({ teamId, goals }) => [teamId, goals]).sort((a, b) => a[0] - b[0]),
    [...totals].filter(([, goals]) => goals > 0).sort((a, b) => a[0] - b[0]));
  const totalArea = cells.reduce((sum, cell) => sum + cell.area, 0);
  const totalGoals = cells.reduce((sum, cell) => sum + cell.goals, 0);
  for (const cell of cells) assert.ok(Math.abs(cell.area / totalArea - cell.goals / totalGoals) <= 0.02);
  const summary = await page.locator(".results-summary").innerText();
  assert.match(summary, new RegExp(`${data.homeWins} home wins, ${data.draws} draws, ${data.awayWins} away wins`));

  for (const viewport of [{ width: 1200, height: 600 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    assert.equal(await page.locator(".view-overview canvas[data-chart-type=bar]").count(), 1);
    assert.equal(await page.locator(".view-overview canvas[data-chart-type=line]").count(), 1);
    assert.equal(await page.locator("#overview-results-table table, #overview-goals-data table").count(), 0);
    await page.waitForFunction(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
    const overflow = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
      elements: [...document.querySelectorAll("*")]
        .filter((element) => element.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
        .slice(0, 10).map((element) => `${element.tagName}.${element.className}`),
    }));
    assert.ok(overflow.scroll <= overflow.width, JSON.stringify(overflow));
  }
  await page.setViewportSize({ width: 1200, height: 600 });
  await page.getByRole("button", { name: "Venues", exact: true }).click();
  await page.getByRole("combobox", { name: "Search for a country" }).fill("England");
  await page.getByRole("option", { name: "England", exact: true }).click();
  await page.getByText("England · completed matches", { exact: true }).waitFor();
  assert.equal(await page.getByRole("form", { name: "Filter team results" }).count(), 0);
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page.getByText(summary, { exact: true }).waitFor();
  assert.equal(await page.locator(".results-summary").innerText(), summary);
});

test("shows overview loading errors without stale charts", async (t) => {
  const { page } = await openDashboard(t);
  await page.route("**/api/v1/overview", (route) => route.fulfill({
    status: 503, json: { error: { code: "DATA_UNAVAILABLE", message: "Overview unavailable" } },
  }));
  await page.reload();
  await page.getByText("Overview unavailable", { exact: true }).waitFor();
  assert.equal(await page.locator("#overview-team-goals-chart .team-goal-cell").count(), 0);
  assert.equal(await page.locator(".view-overview canvas[data-chart-type]").count(), 0);
});

test("keeps default explanatory prose below the measured limit", async (t) => {
  const { page } = await openDashboard(t);
  await page.locator("#overview-team-goals-chart").waitFor();
  const prose = await page.locator(".view-overview > .view-intro, .goals-note").allTextContents();
  await page.getByRole("button", { name: "Venues", exact: true }).click();
  await page.getByRole("combobox", { name: "Search for a country" }).fill("Albania");
  await page.getByRole("option", { name: "Albania", exact: true }).click();
  await page.locator(".travel-summary").waitFor();
  prose.push(await page.locator(".travel-note").innerText());
  const count = prose.map((text) => text.trim()).filter(Boolean).reduce((sum, text) => sum + text.split(/\s+/).length, 0);
  assert.ok(count <= 37, `explanatory prose has ${count} words, maximum 37`);
});
