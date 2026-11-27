import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { errorHandler } from "./api/middleware/errorHandler.js";
import { createApiRouter } from "./api/routes/index.js";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export function createApp({ database = null, config = {} } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "100kb" }));
  app.use("/api/v1", createApiRouter(database, config));

  const frontendBuild = path.join(projectRoot, "dist");
  app.use(express.static(frontendBuild));
  app.get("*path", (_request, response, next) => {
    response.sendFile(path.join(frontendBuild, "index.html"), (error) => {
      if (error) next();
    });
  });
  app.use(errorHandler);

  return app;
}
