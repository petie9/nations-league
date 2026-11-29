import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

test("renders overall team goals independently of shared Overview filters", async (t) => {
  const { page, database } = await openDashboard(t);
  const nextMatchId = database.prepare(
    "SELECT COALESCE(MAX(match_id), 0) + 1 AS nextId FROM matches",
  ).get().nextId;
  const [home, away] = database.prepare("SELECT team_id FROM teams ORDER BY team_id LIMIT 2").all();
  database.prepare(`
    INSERT INTO matches (match_id, status, kickoff_date, matchday, league_name, group_name,
      home_team_id, away_team_id, home_score, away_score, result)
    VALUES (?, 'FINISHED', '2026-10-10', NULL, 'League A', 'Group A1', ?, ?, 0, 1, 'AWAY_WIN')
  `).run(nextMatchId, home.team_id, away.team_id);
  await page.reload();
  await page.locator("#team-results-data table").waitFor();
  await page.locator("#overview-team-goals-chart .team-goal-cell").first().waitFor();
  assert.equal(await page.getByRole("heading", { name: "Goals by team", exact: true }).count(), 1);
  const overviewData = await page.evaluate(async () => (await fetch("/api/v1/overview")).json());
  const expectedTotals = new Map();
  for (const row of overviewData.data.teamGoals) {
    const team = expectedTotals.get(row.team.teamId) ?? {
      teamId: row.team.teamId,
      teamName: row.team.teamName,
      teamCode: row.team.teamCode,
      goals: 0,
    };
    team.goals += row.goals;
    expectedTotals.set(team.teamId, team);
  }
  const expectedPositive = [...expectedTotals.values()]
    .filter((team) => team.goals > 0)
    .sort((left, right) => left.teamName.localeCompare(right.teamName) || left.teamId - right.teamId);
  const cells = await page.locator("#overview-team-goals-chart .team-goal-cell").evaluateAll((nodes) => (
    nodes.map((node) => ({
      teamId: Number(node.dataset.teamId),
      goals: Number(node.dataset.goals),
      area: Number(node.dataset.area),
    })).sort((left, right) => left.teamId - right.teamId)
  ));
  assert.deepEqual(cells.map(({ teamId, goals }) => ({ teamId, goals })), [...expectedPositive].sort(
    (left, right) => left.teamId - right.teamId,
  ).map(
    ({ teamId, goals }) => ({ teamId, goals }),
  ));
  const totalArea = cells.reduce((sum, cell) => sum + cell.area, 0);
  const totalGoals = expectedPositive.reduce((sum, team) => sum + team.goals, 0);
  for (const cell of cells) {
    const expectedShare = cell.goals / totalGoals;
    const actualShare = cell.area / totalArea;
    assert.ok(
      Math.abs(actualShare - expectedShare) <= 0.02,
      `team ${cell.teamId} cell area share ${actualShare} differs from goal share ${expectedShare}`,
    );
  }
  assert.equal(await page.locator("#overview-team-goals-data table").count(), 0);
  assert.equal(await page.locator("#overview-team-goals-streamgraph-data table").count(), 0);
  assert.equal(await page.getByRole("heading", { name: "Goals across matchdays", exact: true }).count(), 0);
  assert.equal(await page.locator("#overview-team-goals-streamgraph").count(), 0);
  assert.equal(await page.locator("#overview-team-goals-chart [data-league]").count(), 0);
  const overviewForm = page.getByRole("form", { name: "Filter tournament data" });
  assert.equal(await overviewForm.count(), 1);
  assert.equal(await overviewForm.evaluate((form) => {
    const goalsPanel = document.querySelector("#overview-team-goals-chart").closest(".panel");
    return Boolean(goalsPanel.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING);
  }), true);
  for (const viewport of [{ width: 1200, height: 600 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    assert.equal(await page.locator(".view-overview canvas[data-chart-type=bar]").count(), 1);
    assert.equal(await page.locator("#overview-team-goals-chart .team-goal-cell").count(), expectedPositive.length);
    assert.equal(await page.locator("#overview-team-goals-data table").count(), 0);
    assert.equal(await page.locator("#overview-team-goals-streamgraph-data table").count(), 0);
    assert.equal(await page.getByRole("heading", { name: "Goals across matchdays", exact: true }).count(), 0);
    assert.equal(await page.locator("#overview-team-goals-streamgraph").count(), 0);
    assert.equal(await page.locator(".view-team-comparison canvas[data-chart-type=doughnut]").count(), 2);
    assert.match(await page.locator("#team-results-data").innerText(), /Wins/i);
    assert.match(await page.locator("#team-results-data").innerText(), /Home/i);
    assert.match(await page.locator("#team-results-data").innerText(), /Away/i);
    assert.equal(await page.locator("#overview-results-table table").count(), 0);
    assert.equal(await page.locator(".view-overview canvas[data-chart-type=line]").count(), 1);
    assert.ok((await page.locator(".results-summary").innerText()).length > 0);
    assert.equal(await page.getByRole("heading", { name: "Tournament totals", exact: true }).count(), 0);
    assert.equal(await page.getByText("Tournament overview metrics", { exact: true }).count(), 0);
    assert.equal(await page.locator(".view-overview .table-scroll").count(), 0);
    assert.equal(await page.locator("#overview-team-goals-chart").count(), 1);
    assert.equal(await page.locator("#overview-team-goals-streamgraph").count(), 0);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
    await overviewForm.getByLabel("Matchday").fill("99");
    await overviewForm.getByRole("button", { name: "Apply filters" }).click();
    await page.getByText("No completed matchday goals with complete scores.").waitFor();
    assert.equal(await page.locator("#overview-team-goals-chart .team-goal-cell").count(), expectedPositive.length);
    const filteredCells = await page.locator("#overview-team-goals-chart .team-goal-cell").evaluateAll((nodes) => (
      nodes.map((node) => ({
        teamId: Number(node.dataset.teamId),
        goals: Number(node.dataset.goals),
      })).sort((left, right) => left.teamId - right.teamId)
    ));
    assert.deepEqual(filteredCells, [...expectedPositive].sort((left, right) => left.teamId - right.teamId).map(
      ({ teamId, goals }) => ({ teamId, goals }),
    ));
    assert.equal(await page.locator("#overview-team-goals-data table").count(), 0);
    assert.equal(await page.locator("#overview-team-goals-streamgraph-data table").count(), 0);
    assert.equal(await page.getByRole("heading", { name: "Goals across matchdays", exact: true }).count(), 0);
    await overviewForm.getByRole("button", { name: "Clear", exact: true }).click();
    const form = page.getByRole("form", { name: "Filter team results" });
    await form.getByLabel("Matchday").fill("99");
    await form.getByRole("button", { name: "Apply filters" }).click();
    await page.getByText("No completed home matches match the selected filters.").waitFor();
    assert.equal(await page.locator(".view-overview canvas[data-chart-type=bar]").count(), 1);
    assert.equal(await page.locator("#overview-team-goals-chart .team-goal-cell").count(), expectedPositive.length);
    await form.getByRole("button", { name: "Clear", exact: true }).click();
    await page.locator("#team-results-data table").waitFor();
  }
  await page.route("**/api/v1/overview*", (route) => route.fulfill({
    status: 503, json: { error: { code: "DATA_UNAVAILABLE", message: "Overview unavailable" } },
  }));
  await overviewForm.getByLabel("Matchday").fill("1");
  await overviewForm.getByRole("button", { name: "Apply filters" }).click();
  await page.getByText("Overview unavailable", { exact: true }).waitFor();
  assert.equal(await page.locator("#overview-team-goals-chart .team-goal-cell").count(), 0);
  assert.equal(await page.locator("#overview-team-goals-data table").count(), 0);
  assert.equal(await page.locator("#overview-team-goals-streamgraph-data table").count(), 0);
  assert.equal(await page.getByRole("heading", { name: "Goals across matchdays", exact: true }).count(), 0);
  await page.unroute("**/api/v1/overview*");
  await overviewForm.getByRole("button", { name: "Clear", exact: true }).click();
  await page.route("**/api/v1/teams/*/results*", (route) => route.fulfill({
    status: 503, json: { error: { code: "DATA_UNAVAILABLE", message: "Results unavailable" } },
  }));
  const selector = page.getByLabel("National team");
  const values = await selector.locator("option").evaluateAll((nodes) => nodes.map((node) => node.value));
  await selector.selectOption(values[1]);
  await page.getByText("Results unavailable", { exact: true }).waitFor();
  assert.equal(await page.locator("#team-results-data table").count(), 0);
});

test("keeps default explanatory prose below the measured limit", async (t) => {
  const { page } = await openDashboard(t);
  await page.locator("#team-results-data table").waitFor();
  assert.match(await page.getByLabel("National team").locator("option:checked").textContent(), /^Albania /);
  const prose = await page.locator(".view-overview > .view-intro, .view-team-comparison > .view-intro, .goals-note, .team-role > .view-status").allTextContents();
  await page.getByRole("button", { name: "Venues", exact: true }).click();
  const search = page.getByRole("combobox", { name: "Search for a country" });
  await search.fill("Albania");
  await page.getByRole("option", { name: "Albania", exact: true }).click();
  await page.locator(".travel-summary").waitFor();
  prose.push(await page.locator(".travel-note").innerText());
  const entries = prose.map((text) => text.trim()).filter(Boolean);
  const count = entries.reduce((sum, text) => sum + text.split(/\s+/).length, 0);
  console.log(`Default explanatory prose (${count} words): ${entries.join(" | ")}`);
  assert.ok(count <= 37, `explanatory prose has ${count} words, maximum 37`);
});
