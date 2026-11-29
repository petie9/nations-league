import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import test from "node:test";
import { createApp } from "../../../backend/src/app.js";
import { openDatabase } from "../../../backend/src/db/database.js";
import { importArchive } from "../../../backend/src/ingestion/importArchive.js";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const archiveDir = path.join(projectRoot, "archive");
const locations = JSON.parse(readFileSync(
  path.join(projectRoot, "backend", "src", "data", "venue-locations.json"),
  "utf8",
));

function findChromeExecutable() {
  const candidates = process.env.CHROME_PATH
    ? [process.env.CHROME_PATH]
    : process.platform === "win32"
      ? [
        path.join(process.env["ProgramFiles"] || "C:\\Program Files", "Google", "Chrome", "Application", "chrome.exe"),
        path.join(process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)", "Google", "Chrome", "Application", "chrome.exe"),
        path.join(process.env.LOCALAPPDATA || "", "Google", "Chrome", "Application", "chrome.exe"),
      ]
      : process.platform === "darwin"
        ? ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]
        : ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"];
  const executable = candidates.find((candidate) => candidate && existsSync(candidate));
  if (!executable) {
    throw new Error("Chrome or Chromium is required; set CHROME_PATH to its executable.");
  }
  return executable;
}

test("renders the initial dashboard under 3 seconds and filters under 1 second", async (t) => {
  const database = openDatabase(":memory:");
  t.after(() => database.close());
  importArchive({ database, archiveDir, locations });

  const server = createApp({ database }).listen(0, "127.0.0.1");
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.once("listening", resolve);
  });
  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  const browser = await chromium.launch({
    executablePath: findChromeExecutable(),
    headless: true,
  });
  t.after(() => browser.close());

  const page = await browser.newPage();
  const renderStartedAt = performance.now();
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: "domcontentloaded" });
  await page.locator(".view-overview canvas[data-chart-type=line][aria-description]").waitFor();
  await page.locator("canvas").first().waitFor();
  const renderDuration = performance.now() - renderStartedAt;
  assert.ok(renderDuration < 3000, `initial dashboard render took ${renderDuration.toFixed(1)} ms`);
  assert.deepEqual(await page.locator(".primary-nav button").allTextContents(), [
    "Overview",
    "Venues",
    "Player Comparison",
  ]);
  assert.equal(await page.locator(".metric-grid").count(), 0);

  const previousStatus = await page.locator(".view-overview > .view-status").textContent();
  const filterStartedAt = performance.now();
  await page.getByRole("form", { name: "Filter tournament data" }).getByLabel("League").selectOption({ label: "League A" });
  await Promise.all([
    page.waitForResponse((response) =>
      response.url().includes("/api/v1/overview") && response.status() === 200),
    page.getByRole("form", { name: "Filter tournament data" }).getByRole("button", { name: "Apply filters" }).click(),
  ]);
  await page.waitForFunction(
    (status) => document.querySelector(".view-overview > .view-status")?.textContent !== status,
    previousStatus,
  );
  const filterDuration = performance.now() - filterStartedAt;
  assert.ok(filterDuration < 1000, `common local filter took ${filterDuration.toFixed(1)} ms`);
});
