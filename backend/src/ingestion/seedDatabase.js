import "dotenv/config";
import { readFileSync } from "node:fs";
import { openDatabase } from "../db/database.js";
import { fileURLToPath } from "node:url";
import { readConfig } from "../config/env.js";
import { formatImportReport } from "./importReport.js";
import { importArchive } from "./importArchive.js";

const config = readConfig();
const locations = JSON.parse(readFileSync(
  fileURLToPath(new URL("../data/venue-locations.json", import.meta.url)),
  "utf8",
));
const database = openDatabase(config.databasePath);

try {
  const report = importArchive({ database, archiveDir: config.archiveDir, locations });
  console.log(formatImportReport(report));
} catch (error) {
  console.error(`Archive import failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  database.close();
}
