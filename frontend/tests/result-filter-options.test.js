import assert from "node:assert/strict";
import test from "node:test";
import { getGroupOptions, getMatchdayOptions, isValidScope, reconcileScope } from "../src/utils/result-filter-options.js";

const pairs = [
  { groupName: "Group A", matchday: 10 },
  { groupName: "Group A", matchday: 2 },
  { groupName: "Group A", matchday: 2 },
  { groupName: "Group B", matchday: null },
  { groupName: "Group B", matchday: 3 },
  { groupName: null, matchday: 4 },
  { groupName: null, matchday: null },
];

test("derives distinct dependent choices including null-group matches", () => {
  assert.deepEqual(getGroupOptions(pairs), ["Group A", "Group B"]);
  assert.deepEqual(getMatchdayOptions(pairs, "Group A"), [2, 10]);
  assert.deepEqual(getMatchdayOptions(pairs, ""), [2, 3, 4, 10]);
  assert.deepEqual(getMatchdayOptions([{ groupName: null, matchday: null }], ""), []);
  assert.deepEqual(getGroupOptions([]), []);
});

test("validates scopes and reconciles group before matchday", () => {
  assert.equal(isValidScope(pairs, { group: "Group A", matchday: 2 }), true);
  assert.equal(isValidScope(pairs, { group: "Group A", matchday: 3 }), false);
  assert.equal(isValidScope(pairs, { group: "Group C" }), false);
  assert.equal(isValidScope(pairs, { matchday: 4 }), true);
  assert.deepEqual(reconcileScope(pairs, { group: "Group C", matchday: 4 }), {
    scope: { matchday: 4 }, reset: ["group"],
  });
  assert.deepEqual(reconcileScope(pairs, { group: "Group C", matchday: 99 }), {
    scope: {}, reset: ["group", "matchday"],
  });
  assert.deepEqual(reconcileScope(pairs, { group: "Group A", matchday: 3 }), {
    scope: { group: "Group A" }, reset: ["matchday"],
  });
  assert.deepEqual(reconcileScope(pairs, { group: "Group A", matchday: 2 }), {
    scope: { group: "Group A", matchday: 2 }, reset: [],
  });
  assert.deepEqual(reconcileScope([], { group: "Group A", matchday: 2 }), {
    scope: {}, reset: ["group", "matchday"],
  });
});
