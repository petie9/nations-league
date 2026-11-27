import "dotenv/config";
import { createApp } from "./app.js";
import { openDatabase } from "./db/database.js";
import { readConfig } from "./config/env.js";

const config = readConfig();
const database = openDatabase(config.databasePath);
const app = createApp({ database, config });
const server = app.listen(config.port, () => {
  console.log(`Nations League API listening on http://localhost:${config.port}`);
});

function closeServer() {
  server.close((error) => {
    database.close();
    if (error) {
      console.error("API server shutdown failed:", error);
      process.exitCode = 1;
    }
  });
}

process.once("SIGINT", closeServer);
process.once("SIGTERM", closeServer);
