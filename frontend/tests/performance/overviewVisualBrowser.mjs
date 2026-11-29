import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

test("removes team-goal UI and keeps shared Overview filters available", async (t) => {
  const { page } = await openDashboard(t);
  await page.locator("#team-results-data table").waitFor();
  assert.equal(await page.getByRole("heading", { name: "Goals by team", exact: true }).count(), 0);
  assert.equal(await page.locator("#overview-team-goals-chart").count(), 0);
  assert.equal(await page.locator("#overview-team-goals-data").count(), 0);
  const overviewForm = page.getByRole("form", { name: "Filter tournament data" });
  assert.equal(await overviewForm.count(), 1);
  for (const viewport of [{ width: 1200, height: 600 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    assert.equal(await page.locator(".view-overview canvas[data-chart-type=bar]").count(), 1);
    assert.equal(await page.locator(".view-overview canvas[data-chart-type=treemap]").count(), 0);
    assert.equal(await page.locator(".view-team-comparison canvas[data-chart-type=doughnut]").count(), 2);
    assert.match(await page.locator("#team-results-data").innerText(), /Wins/i);
    assert.match(await page.locator("#team-results-data").innerText(), /Home/i);
    assert.match(await page.locator("#team-results-data").innerText(), /Away/i);
    assert.equal(await page.locator("#overview-results-table table").count(), 0);
    assert.equal(await page.locator(".view-overview canvas[data-chart-type=line]").count(), 1);
    assert.ok((await page.locator(".results-summary").innerText()).length > 0);
    const totalsPanel = page.getByRole("heading", { name: "Tournament totals", exact: true }).locator("..");
    assert.equal(await totalsPanel.locator("table").count(), 1);
    assert.match(await totalsPanel.locator("table").innerText(), /Tournament overview metrics/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
    await overviewForm.getByLabel("Matchday").fill("99");
    await overviewForm.getByRole("button", { name: "Apply filters" }).click();
    await page.getByText("No completed matchday goals with complete scores.").waitFor();
    assert.equal(await page.locator(".view-overview canvas[data-chart-type=treemap]").count(), 0);
    await overviewForm.getByRole("button", { name: "Clear", exact: true }).click();
    const form = page.getByRole("form", { name: "Filter team results" });
    await form.getByLabel("Matchday").fill("99");
    await form.getByRole("button", { name: "Apply filters" }).click();
    await page.getByText("No completed home matches match the selected filters.").waitFor();
    assert.equal(await page.locator(".view-overview canvas[data-chart-type=bar]").count(), 1);
    assert.equal(await page.locator(".view-overview canvas[data-chart-type=treemap]").count(), 0);
    await form.getByRole("button", { name: "Clear", exact: true }).click();
    await page.locator("#team-results-data table").waitFor();
  }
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
