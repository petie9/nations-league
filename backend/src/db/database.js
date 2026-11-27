import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";

const migrationPath = fileURLToPath(new URL("./migrations/001-initial-schema.sql", import.meta.url));

export function openDatabase(databasePath) {
  if (typeof databasePath !== "string" || databasePath.trim() === "") {
    throw new TypeError("A database path is required.");
  }
  if (databasePath !== ":memory:") {
    mkdirSync(path.dirname(path.resolve(databasePath)), { recursive: true });
  }

  const database = new Database(databasePath);
  try {
    database.pragma("foreign_keys = ON");
    database.pragma("busy_timeout = 5000");
    const schemaVersion = database.pragma("user_version", { simple: true });
    if (schemaVersion > 1) {
      throw new Error(`Database schema version ${schemaVersion} is newer than this application supports.`);
    }
    if (schemaVersion === 0) {
      const schema = readFileSync(migrationPath, "utf8");
      database.transaction(() => {
        database.exec(schema);
        database.pragma("user_version = 1");
      }).immediate();
    }
    return database;
  } catch (error) {
    database.close();
    throw error;
  }
}

export function runInTransaction(database, callback) {
  if (typeof callback !== "function") {
    throw new TypeError("A transaction callback is required.");
  }
  return database.transaction(callback).immediate();
}
