import assert from "node:assert/strict";
import test from "node:test";
import { openDashboard } from "./browserFixture.mjs";

function getDatesBetween(startDate, endDate) {
  const date = new Date(`${startDate}T00:00:00.000Z`);
  const end = new Date(`${endDate}T00:00:00.000Z`);
  const dates = [];
  while (date <= end) {
    dates.push(date.toISOString().slice(0, 10));
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return dates;
}

test("renders combined daily goals with pointer, keyboard, filters, and responsive layout", async (t) => {
  const { page, database } = await openDashboard(t);
  const cells = page.locator(".goals-calendar-day");
  await cells.first().waitFor();

  const range = await page.evaluate(async () => (await fetch("/api/v1/overview")).json());
  const { calendarRange, goalsByDate } = range.data;
  const independentRows = database.prepare(`
    SELECT kickoff_date AS date, SUM(home_score + away_score) AS goals
    FROM matches
    WHERE status = 'FINISHED' AND home_score IS NOT NULL AND away_score IS NOT NULL
      AND kickoff_date IS NOT NULL AND TRIM(kickoff_date) <> ''
    GROUP BY kickoff_date
    ORDER BY kickoff_date
  `).all();
  assert.deepEqual(goalsByDate, independentRows);

  const expectedGoals = new Map(independentRows.map((row) => [row.date, row.goals]));
  const expectedDates = getDatesBetween(calendarRange.startDate, calendarRange.endDate);
  const rendered = await cells.evaluateAll((nodes) => nodes.map((cell) => ({
    date: cell.dataset.date,
    goals: Number(cell.dataset.goals),
    ariaLabel: cell.getAttribute("aria-label"),
  })));
  assert.deepEqual(rendered.map(({ date }) => date), expectedDates);
  for (const cell of rendered) {
    assert.equal(cell.goals, expectedGoals.get(cell.date) ?? 0);
    assert.match(cell.ariaLabel, new RegExp(`${cell.date}.*${cell.goals} goals?`));
  }

  const firstCell = cells.first();
  await firstCell.focus();
  await page.waitForFunction(() => document.querySelector(".goals-calendar-detail")?.textContent.includes("goal"));
  const focusedDate = await firstCell.getAttribute("data-date");
  assert.match(await page.locator(".goals-calendar-detail").innerText(), new RegExp(focusedDate));

  const secondCell = cells.nth(1);
  await secondCell.hover();
  const hoveredDate = await secondCell.getAttribute("data-date");
  assert.match(await page.locator(".goals-calendar-detail").innerText(), new RegExp(hoveredDate));

  const form = page.getByRole("form", { name: "Filter tournament data" });
  const updateStart = Date.now();
  await form.getByLabel("From date").fill("2026-09-25");
  await form.getByLabel("To date").fill("2026-09-26");
  await form.getByRole("button", { name: "Apply filters" }).click();
  await page.waitForFunction(() => (
    document.querySelector(".goals-calendar-day")?.dataset.date === "2026-09-25"
  ));
  assert.ok(Date.now() - updateStart < 2000);
  assert.deepEqual(await cells.evaluateAll((nodes) => nodes.map((cell) => cell.dataset.date)), [
    "2026-09-25", "2026-09-26",
  ]);

  await form.getByLabel("Matchday").fill("99");
  await form.getByRole("button", { name: "Apply filters" }).click();
  await page.locator(".goals-calendar-empty").waitFor();
  assert.equal(await cells.count(), 0);

  await form.getByRole("button", { name: "Clear", exact: true }).click();
  await cells.first().waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForFunction(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    null,
    { timeout: 2000 },
  );
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));

  await page.route("**/api/v1/overview*", (route) => route.fulfill({
    status: 503,
    json: { error: { code: "DATA_UNAVAILABLE", message: "Calendar unavailable" } },
  }));
  await form.getByLabel("Matchday").fill("1");
  await form.getByRole("button", { name: "Apply filters" }).click();
  await page.getByText("Calendar unavailable", { exact: true }).waitFor();
  assert.equal(await cells.count(), 0);
});
