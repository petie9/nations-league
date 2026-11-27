import assert from "node:assert/strict";
import express from "express";
import test from "node:test";
import { errorHandler } from "../../src/api/middleware/errorHandler.js";
import { validateQuery } from "../../src/api/middleware/validateQuery.js";

async function withServer(app, callback) {
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const address = server.address();

  try {
    await callback(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

test("returns sanitized JSON for unexpected API failures", async () => {
  const app = express();
  app.get("/api/v1/failure", () => {
    throw new Error("database password must not be exposed");
  });
  app.use(errorHandler);

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/v1/failure`);
    const body = await response.json();

    assert.equal(response.status, 500);
    assert.equal(body.error.code, "INTERNAL_ERROR");
    assert.equal(body.error.message, "An unexpected error occurred.");
    assert.equal(JSON.stringify(body).includes("database password"), false);
  });
});

test("returns structured JSON errors for known client failures", async () => {
  const app = express();
  app.get("/api/v1/bad-request", (_request, _response, next) => {
    const error = new Error("Invalid page value.");
    error.status = 400;
    error.code = "VALIDATION_ERROR";
    next(error);
  });
  app.use(errorHandler);

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/v1/bad-request`);
    const body = await response.json();

    assert.equal(response.status, 400);
    assert.deepEqual(body, {
      error: { code: "VALIDATION_ERROR", message: "Invalid page value." },
    });
  });

  test("validates and normalizes query parameters before handling a request", async () => {
    const app = express();
    app.get(
      "/api/v1/items",
      validateQuery({ page: { type: "integer", min: 1, max: 5, defaultValue: 1 } }),
      (request, response) => response.json(request.validatedQuery),
    );
    app.use(errorHandler);

    await withServer(app, async (baseUrl) => {
      const validResponse = await fetch(`${baseUrl}/api/v1/items?page=3`);
      assert.deepEqual(await validResponse.json(), { page: 3 });

      const invalidResponse = await fetch(`${baseUrl}/api/v1/items?page=0`);
      const body = await invalidResponse.json();
      assert.equal(invalidResponse.status, 400);
      assert.equal(body.error.code, "VALIDATION_ERROR");
    });
  });
});
