import { ApiError } from "../api/middleware/apiError.js";

function groupNameVariants(value) {
  const normalized = value.trim().replace(/\s+/g, " ");
  const shortName = normalized.replace(/^group\s+/i, "");
  return [...new Set([normalized, `Group ${shortName}`])];
}

export function resolveGroup(database, group, league) {
  if (typeof group !== "string" || !group.trim()) return null;

  const [firstName, secondName] = groupNameVariants(group);
  const clauses = ["(group_name = ? COLLATE NOCASE OR group_name = ? COLLATE NOCASE)"];
  const values = [firstName, secondName];
  if (league) {
    clauses.push("league_name = ? COLLATE NOCASE");
    values.push(league);
  }

  const groups = database.prepare(`
    SELECT league_name, group_name
    FROM (
      SELECT league_name, group_name FROM standings
      UNION
      SELECT league_name, group_name FROM matches WHERE group_name IS NOT NULL
    )
    WHERE ${clauses.join(" AND ")}
    ORDER BY league_name COLLATE NOCASE, group_name COLLATE NOCASE
  `).all(...values);

  if (groups.length > 1) {
    throw new ApiError(409, "AMBIGUOUS_GROUP", `Group "${group}" matches more than one league.`);
  }
  return groups[0] || null;
}
