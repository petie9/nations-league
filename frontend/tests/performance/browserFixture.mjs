import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createApp } from "../../../backend/src/app.js";
import { openDatabase } from "../../../backend/src/db/database.js";
import { importArchive } from "../../../backend/src/ingestion/importArchive.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

export async function openDashboard(t) {
  const locations = JSON.parse(readFileSync(path.join(root, "backend", "src", "data", "venue-locations.json"), "utf8"));
  const database = openDatabase(":memory:");
  t.after(() => database.close());
  importArchive({ database, archiveDir: path.join(root, "archive"), locations });
  const server = createApp({ database }).listen(0, "127.0.0.1");
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.once("listening", resolve);
  });
  t.after(() => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())));
  const candidates = [
    process.env.CHROME_PATH,
    path.join(process.env.ProgramFiles || "C:\\Program Files", "Google", "Chrome", "Application", "chrome.exe"),
    path.join(process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)", "Google", "Chrome", "Application", "chrome.exe"),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  ].filter(Boolean);
  const executablePath = candidates.find(existsSync);
  if (!executablePath) throw new Error("Chrome or Chromium is required; set CHROME_PATH.");
  const browser = await chromium.launch({ executablePath, headless: true });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1200, height: 600 } });
  await page.route("https://**", (route) => route.abort());
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  return { page, database };
}
