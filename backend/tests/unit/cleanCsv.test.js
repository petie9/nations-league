import assert from "node:assert/strict";
import test from "node:test";
import {
  cleanText,
  normalizeEnum,
  normalizeIdentifier,
  parseCsvContent,
  parseDate,
  parseInteger,
  parseNumber,
  parseTimestamp,
} from "../../src/ingestion/cleanCsv.js";

test("parses UTF-8 BOM CSV content and validates required headers", () => {
  const rows = parseCsvContent("\uFEFFid,name\r\n1,Élodie\n", {
    fileName: "players.csv",
    requiredColumns: ["id", "name"],
  });

  assert.deepEqual(rows, [{ id: "1", name: "Élodie" }]);
  assert.throws(
    () => parseCsvContent("id\n1\n", { fileName: "players.csv", requiredColumns: ["name"] }),
    /players\.csv.*name/,
  );
});

test("normalizes integral numeric identifiers without accepting fractions", () => {
  assert.equal(normalizeIdentifier("123"), 123);
  assert.equal(normalizeIdentifier("123.0"), 123);
  assert.equal(normalizeIdentifier(" 00123.000 "), 123);
  assert.throws(() => normalizeIdentifier("123.5"), /integer identifier/);
  assert.throws(() => normalizeIdentifier("9007199254740992"), /safe integer/);
  assert.throws(() => normalizeIdentifier(""), /required/);
});

test("parses strict calendar dates and ISO timestamps", () => {
  assert.equal(parseDate("2026-09-24"), "2026-09-24");
  assert.throws(() => parseDate("2026-02-30"), /valid YYYY-MM-DD date/);
  assert.throws(() => parseDate("09/24/2026"), /valid YYYY-MM-DD date/);
  assert.equal(parseTimestamp("2026-10-13T02:19:32Z"), "2026-10-13T02:19:32.000Z");
  assert.throws(() => parseTimestamp("not-a-time"), /valid ISO timestamp/);
});

test("trims text, normalizes enum keys, and preserves blank numeric values as null", () => {
  assert.equal(cleanText("  Estádio José Alvalade  "), "Estádio José Alvalade");
  assert.equal(cleanText("  "), null);
  assert.equal(normalizeEnum(" finished ", ["FINISHED", "UPCOMING"], "status"), "FINISHED");
  assert.throws(() => normalizeEnum("POSTPONED", ["FINISHED", "UPCOMING"], "status"), /status/);
  assert.equal(parseInteger("", "attendance"), null);
  assert.equal(parseInteger("0", "attendance"), 0);
  assert.throws(() => parseInteger("4.5", "attendance"), /attendance/);
  assert.equal(parseNumber("  ", "goals"), null);
  assert.equal(parseNumber("0", "goals"), 0);
  assert.equal(parseNumber("31.03", "top_speed"), 31.03);
  assert.throws(() => parseNumber("NaN", "top_speed"), /top_speed/);
});
