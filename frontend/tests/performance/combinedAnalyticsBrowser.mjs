import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

async function chooseCountry(page, name) {
  await page.getByRole("combobox", { name: "Search for a country" }).fill(name);
  await page.getByRole("option", { name, exact: true }).click();
}

test("loads unrestricted results once per country independently of venue insights", async (t) => {
  const { page, database } = await openDashboard(t);
  const england = database.prepare("SELECT team_id FROM teams WHERE team_name = ?").get("England").team_id;
  const albania = database.prepare("SELECT team_id FROM teams WHERE team_name = ?").get("Albania").team_id;
  database.prepare("DELETE FROM matches WHERE home_team_id IN (?, ?) OR away_team_id IN (?, ?)").run(england, albania, england, albania);
  const add = database.prepare(`
    INSERT INTO matches (match_id, status, kickoff_date, league_name, group_name, matchday,
      home_team_id, away_team_id, home_score, away_score, result)
    VALUES (?, ?, '2026-10-10', 'League A', ?, ?, ?, ?, ?, ?, ?)
  `);
  const id = database.prepare("SELECT COALESCE(MAX(match_id), 0) AS id FROM matches").get().id;
  add.run(id + 1, "FINISHED", "Group Fixture", 1, england, albania, 2, 0, "HOME_WIN");
  add.run(id + 2, "FINISHED", null, null, albania, england, null, null, null);
  add.run(id + 3, "UPCOMING", "Group Upcoming", 99, england, albania, null, null, null);
  const requests = [];
  page.on("request", (request) => {
    if (/\/teams\/\d+\/(results|result-filter-options)/.test(request.url())) requests.push(request.url());
  });
  assert.deepEqual(await page.locator(".primary-nav button").allTextContents(), ["Overview", "Venues", "Player Comparison"]);
  await page.getByRole("button", { name: "Venues", exact: true }).click();
  assert.equal(await page.getByRole("form", { name: "Filter team results" }).count(), 0);
  assert.equal(await page.getByRole("heading", { name: "Team result filters" }).count(), 0);
  for (const [name, idValue, expected] of [
    ["England", england, [["Wins: 1", "Draws: 0", "Losses: 0", "Unknown: 0"], ["Wins: 0", "Draws: 0", "Losses: 0", "Unknown: 1"]]],
    ["Albania", albania, [["Wins: 0", "Draws: 0", "Losses: 0", "Unknown: 1"], ["Wins: 0", "Draws: 0", "Losses: 1", "Unknown: 0"]]],
  ]) {
    await chooseCountry(page, name);
    await page.getByText(`${name} · completed matches`, { exact: true }).waitFor();
    const roles = page.locator(".view-team-comparison .team-role");
    for (let i = 0; i < 2; i++) {
      assert.deepEqual(await roles.nth(i).locator(".team-result-counts li").allTextContents(), expected[i]);
    }
    assert.equal(requests.filter((url) => new URL(url).pathname.endsWith(`/${idValue}/results`)).length, 1);
    await page.locator(".travel-summary").waitFor();
    assert.ok(await page.locator("#venue-group-goals-heading").count());
    assert.ok(await page.locator(".leaflet-container").count());
  }
  assert.equal(requests.length, 2);
  assert.ok(requests.every((url) => new URL(url).search === ""));
  assert.equal(await page.locator(".applied-filters, .filter-feedback").count(), 0);
});
