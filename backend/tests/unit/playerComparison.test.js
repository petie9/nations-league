import assert from "node:assert/strict";
import test from "node:test";
import { calculatePercentile } from "../../src/services/playerService.js";

test("calculates ascending percentiles and assigns the midrank to ties", () => {
  assert.equal(calculatePercentile(10, [10, 20, 30]), 0);
  assert.equal(calculatePercentile(20, [10, 20, 30]), 50);
  assert.equal(calculatePercentile(30, [10, 20, 30]), 100);
  assert.equal(calculatePercentile(5, [5, 5, 10]), 25);
});

test("centers a single available value and preserves unavailable values", () => {
  assert.equal(calculatePercentile(4, [4]), 50);
  assert.equal(calculatePercentile(null, [1, 2]), null);
});
