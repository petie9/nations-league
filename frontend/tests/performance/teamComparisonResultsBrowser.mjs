import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

test("shows all home and away counts next to their charts without a results table", async (t) => {
  const { page } = await openDashboard(t);
  const comparison = page.locator(".view-team-comparison");
  await comparison.locator("canvas[data-chart-type=doughnut]").first().waitFor();

  assert.equal(await comparison.locator("#team-results-data").count(), 0);
  assert.equal(await comparison.locator("canvas[data-chart-type=doughnut]").count(), 2);

  const teamId = await comparison.getByLabel("National team").inputValue();
  const response = await page.evaluate(async (selectedTeamId) => (
    (await fetch(`/api/v1/teams/${selectedTeamId}/results`)).json()
  ), teamId);
  for (const [index, role] of ["home", "away"].entries()) {
    const expected = response.data[role];
    const unknown = expected.matchesPlayed - expected.wins - expected.draws - expected.losses;
    const roleView = comparison.locator(".team-role").nth(index);
    assert.equal(await roleView.getByRole("heading", { name: role === "home" ? "Home" : "Away", exact: true }).count(), 1);
    const summary = await roleView.locator(".team-result-summary").innerText();
    assert.match(summary, new RegExp(`${expected.matchesPlayed} completed matches`));
    const counts = await roleView.locator(".team-result-counts li").allTextContents();
    assert.deepEqual(counts, [
      `Wins: ${expected.wins}`,
      `Draws: ${expected.draws}`,
      `Losses: ${expected.losses}`,
      `Unknown: ${unknown}`,
    ]);
  }
  assert.equal(await comparison.getByText("Home and away completed match results", { exact: true }).count(), 0);
});
