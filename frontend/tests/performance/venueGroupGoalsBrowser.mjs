import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

async function chooseCountry(page, name) {
  const search = page.getByRole("combobox", { name: "Search for a country" });
  await search.fill(name);
  await page.getByRole("option", { name, exact: true }).click();
}

async function getScoredGroups(page) {
  return page.evaluate(async () => {
    const rankingsResponse = await fetch("/api/v1/standings/rankings");
    const rankings = (await rankingsResponse.json()).data;
    const groups = [];
    for (const group of rankings.groups) {
      const query = new URLSearchParams({
        league: group.leagueName,
        group: group.groupName,
      });
      const response = await fetch(`/api/v1/overview?${query}`);
      const data = (await response.json()).data;
      const hasNumberedGoals = data.teamGoalsByMatchday.some(
        (row) => row.matchday !== null && row.goals > 0,
      );
      if (hasNumberedGoals) groups.push({ ...group, goalRows: data.teamGoalsByMatchday });
    }
    return groups;
  });
}

async function assertTrendMatchesGroup(page, group) {
  const heading = await page.locator("#venue-group-goals-heading").textContent();
  assert.ok(heading.includes(group.leagueName));
  assert.ok(heading.includes(group.groupName));

  const expectedMatchdays = [...new Set(
    group.goalRows.filter((row) => row.matchday !== null).map((row) => row.matchday),
  )].sort((left, right) => left - right);
  assert.deepEqual(
    await page.locator("#venue-group-goals-streamgraph .streamgraph-tick").allTextContents(),
    expectedMatchdays.map(String),
  );
  const layerIds = await page.locator("#venue-group-goals-streamgraph .team-goals-stream-layer").evaluateAll(
    (nodes) => nodes.map((node) => Number(node.dataset.teamId)).sort((left, right) => left - right),
  );
  assert.deepEqual(
    layerIds,
    group.teams.map((team) => team.teamId).sort((left, right) => left - right),
  );

  for (const team of group.teams) {
    const layer = page.locator(`#venue-group-goals-streamgraph [data-team-id="${team.teamId}"]`);
    const detail = await layer.getAttribute("aria-label");
    assert.ok(detail.includes(team.teamName));
    await layer.focus();
    assert.equal(await layer.evaluate((element) => document.activeElement === element), true);
    for (const matchday of expectedMatchdays) {
      const goals = group.goalRows
        .filter((row) => row.matchday === matchday && row.team.teamId === team.teamId)
        .reduce((total, row) => total + row.goals, 0);
      assert.ok(detail.includes(`Matchday ${matchday}: ${goals} goals`));
    }
    assert.ok(await page.locator("#venue-group-goals-legend").getByText(team.teamName, { exact: true }).count());
  }
  const unknownGoals = group.goalRows
    .filter((row) => row.matchday === null)
    .reduce((total, row) => total + row.goals, 0);
  if (unknownGoals) {
    assert.match(
      await page.locator("#venue-group-goals-notice").textContent(),
      new RegExp(`${unknownGoals} goals? from matches with an unknown matchday`),
    );
  } else {
    assert.equal(await page.locator("#venue-group-goals-notice").isVisible(), false);
  }
}

test("shows only the selected group's goal trend and clears it on selection changes", async (t) => {
  const { page } = await openDashboard(t);
  const groups = await getScoredGroups(page);
  assert.ok(groups.length >= 2, "the archive should contain at least two groups with numbered goals");
  const firstGroup = groups[0];
  const secondGroup = groups.find((group) => (
    group.leagueName !== firstGroup.leagueName || group.groupName !== firstGroup.groupName
  ));

  await page.getByRole("button", { name: "Venues", exact: true }).click();
  assert.match(await page.locator("#venue-group-goals-status").textContent(), /Select a country/i);
  await chooseCountry(page, firstGroup.teams[0].teamName);
  await page.locator("#venue-group-goals-streamgraph").waitFor();
  await assertTrendMatchesGroup(page, firstGroup);
  await page.getByText(`${firstGroup.teams[0].teamName} · completed matches`, { exact: true }).waitFor();
  assert.equal(await page.getByRole("form", { name: "Filter team results" }).count(), 0);

  await chooseCountry(page, secondGroup.teams[0].teamName);
  await page.locator("#venue-group-goals-streamgraph").waitFor();
  await assertTrendMatchesGroup(page, secondGroup);
  await page.getByText(`${secondGroup.teams[0].teamName} · completed matches`, { exact: true }).waitFor();
  assert.equal(await page.getByRole("form", { name: "Filter team results" }).count(), 0);

  const layer = page.locator("#venue-group-goals-streamgraph .team-goals-stream-layer").first();
  await layer.focus();
  await page.locator("#venue-group-goals-chart").evaluate((element) => { element.style.paddingBottom = "10px"; });
  await page.waitForTimeout(100);
  assert.equal(await layer.evaluate((element) => document.activeElement === element), true);

  await page.getByRole("button", { name: "Clear selection" }).click();
  assert.match(await page.locator("#venue-group-goals-status").textContent(), /Select a country/i);
  assert.equal(await page.locator("#venue-group-goals-streamgraph").count(), 0);

  await page.setViewportSize({ width: 390, height: 844 });
  await chooseCountry(page, secondGroup.teams[0].teamName);
  await page.locator("#venue-group-goals-streamgraph").waitFor();
  assert.ok(await page.locator("#venue-group-goals-legend").isVisible());
  assert.ok(await page.evaluate(() => (
    document.documentElement.scrollWidth <= document.documentElement.clientWidth
  )));
});

test("clears previous group details for empty and failed goal requests", async (t) => {
  const { page } = await openDashboard(t);
  const groups = await getScoredGroups(page);
  assert.ok(groups.length >= 2, "the archive should contain at least two groups with numbered goals");
  const [emptyGroup, failedGroup] = groups;
  await page.route("**/api/v1/overview*", async (route) => {
    const url = new URL(route.request().url());
    const selectedGroup = url.searchParams.get("group");
    const selectedLeague = url.searchParams.get("league");
    if (selectedGroup === emptyGroup.groupName && selectedLeague === emptyGroup.leagueName) {
      await route.fulfill({ json: { data: { teamGoalsByMatchday: [] } } });
    } else if (selectedGroup === failedGroup.groupName && selectedLeague === failedGroup.leagueName) {
      await route.fulfill({
        status: 503,
        json: { error: { code: "DATA_UNAVAILABLE", message: "Trend unavailable" } },
      });
    } else {
      await route.continue();
    }
  });

  await page.getByRole("button", { name: "Venues", exact: true }).click();
  await chooseCountry(page, emptyGroup.teams[0].teamName);
  await page.getByText(/No numbered goal data/i).waitFor();
  assert.equal(await page.locator("#venue-group-goals-streamgraph .team-goals-stream-layer").count(), 0);

  await chooseCountry(page, failedGroup.teams[0].teamName);
  await page.getByText("Trend unavailable", { exact: true }).waitFor();
  assert.equal(await page.locator("#venue-group-goals-streamgraph").count(), 0);
  assert.equal(await page.locator("#venue-group-goals-legend li").count(), 0);
});

test("ignores an older group-goal response after selecting another country", async (t) => {
  const { page } = await openDashboard(t);
  const groups = await getScoredGroups(page);
  assert.ok(groups.length >= 2, "the archive should contain at least two groups with numbered goals");
  const [delayedGroup, currentGroup] = groups;
  let releaseDelayed;
  let delayedRequestSeen;
  const delayedGate = new Promise((resolve) => { releaseDelayed = resolve; });
  const requestSeen = new Promise((resolve) => { delayedRequestSeen = resolve; });
  await page.route("**/api/v1/overview*", async (route) => {
    const url = new URL(route.request().url());
    if (
      url.searchParams.get("league") === delayedGroup.leagueName
      && url.searchParams.get("group") === delayedGroup.groupName
    ) {
      delayedRequestSeen();
      await delayedGate;
    }
    await route.continue();
  });

  try {
    await page.getByRole("button", { name: "Venues", exact: true }).click();
    await chooseCountry(page, delayedGroup.teams[0].teamName);
    await requestSeen;
    await chooseCountry(page, currentGroup.teams[0].teamName);
    await page.waitForFunction((groupName) => (
      document.querySelector("#venue-group-goals-status")?.textContent.includes("Showing")
      && document.querySelector("#venue-group-goals-heading")?.textContent.includes(groupName)
    ), currentGroup.groupName);
    const delayedResponse = page.waitForResponse((response) => {
      const url = new URL(response.url());
      return url.pathname.endsWith("/api/v1/overview")
        && url.searchParams.get("league") === delayedGroup.leagueName
        && url.searchParams.get("group") === delayedGroup.groupName;
    });
    releaseDelayed();
    await delayedResponse;
    await assertTrendMatchesGroup(page, currentGroup);
  } finally {
    releaseDelayed();
  }
});
