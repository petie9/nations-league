import assert from "node:assert/strict";
import test from "node:test";
import { normalizePlayerFilters } from "../src/utils/playerFilters.js";

test("normalizes each player selector's country and position filters", () => {
  assert.deepEqual(
    normalizePlayerFilters({ countryCode: " eng ", position: "forward", teamId: "" }),
    { countryCode: "ENG", position: "FORWARD" },
  );
  assert.throws(() => normalizePlayerFilters({ position: "COACH" }), /Select a valid player position/);
});
