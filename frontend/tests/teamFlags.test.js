import assert from "node:assert/strict";
import test from "node:test";
import { getTeamFlag } from "../src/utils/teamFlags.js";

test("maps known archive team codes to their flags", () => {
  const activeArchiveCodes = [
    "ALB", "AND", "ARM", "AUT", "AZE", "BEL", "BIH", "BLR", "BUL", "CRO",
    "CYP", "CZE", "DEN", "ENG", "ESP", "EST", "FIN", "FRA", "FRO", "GEO",
    "GER", "GIB", "GRE", "HUN", "ISL", "IRL", "ISR", "ITA", "KAZ", "KOS",
    "LIE", "LTU", "LUX", "LVA", "MDA", "MKD", "MLT", "MNE", "NED", "NIR",
    "NOR", "POL", "POR", "ROU", "SCO", "SMR", "SRB", "SUI", "SVK", "SVN",
    "SWE", "TUR", "UKR", "WAL",
  ];
  assert.ok(activeArchiveCodes.every((code) => getTeamFlag(code)));
  assert.equal(getTeamFlag("FRA"), "🇫🇷");
});

test("does not guess a flag for an unknown team code", () => {
  assert.equal(getTeamFlag("XXX"), null);
  assert.equal(getTeamFlag(null), null);
});
