import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const DEFAULT_MAP_TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

export class ConfigurationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ConfigurationError";
  }
}

function resolveFromRoot(value, fallback) {
  const resolved = value || fallback;
  return path.isAbsolute(resolved) ? resolved : path.resolve(projectRoot, resolved);
}

export function readConfig(environment = process.env) {
  const rawPort = environment.PORT ?? "3000";
  const port = Number(rawPort);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new ConfigurationError("PORT must be an integer between 1 and 65535.");
  }

  const archiveDir = resolveFromRoot(environment.ARCHIVE_DIR, "archive");
  const databasePath = resolveFromRoot(environment.DATABASE_PATH, "data/nations-league.sqlite");
  const mapTileUrl = environment.MAP_TILE_URL || DEFAULT_MAP_TILE_URL;

  if (!mapTileUrl.startsWith("https://") && !mapTileUrl.startsWith("http://")) {
    throw new ConfigurationError("MAP_TILE_URL must be an absolute HTTP or HTTPS URL.");
  }

  return { port, archiveDir, databasePath, mapTileUrl, projectRoot };
}
