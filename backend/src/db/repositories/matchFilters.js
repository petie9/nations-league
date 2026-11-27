import { ApiError } from "../../api/middleware/apiError.js";

export function buildMatchFilter(filters = {}, alias = "m") {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(alias)) {
    throw new TypeError("Invalid SQL table alias.");
  }
  if (filters.dateFrom && filters.dateTo && filters.dateFrom > filters.dateTo) {
    throw new ApiError(400, "VALIDATION_ERROR", "dateFrom must be on or before dateTo.");
  }

  const clauses = [];
  const values = [];
  for (const [filterName, column, operator = "="] of [
    ["status", "status"],
    ["league", "league_name"],
    ["group", "group_name"],
    ["matchday", "matchday"],
    ["dateFrom", "kickoff_date", ">="],
    ["dateTo", "kickoff_date", "<="],
    ["venueId", "venue_id"],
  ]) {
    const value = filters[filterName];
    if (value !== undefined && value !== null && value !== "") {
      clauses.push(`${alias}.${column} ${operator} ?`);
      values.push(value);
    }
  }
  if (filters.teamId !== undefined && filters.teamId !== null) {
    clauses.push(`(${alias}.home_team_id = ? OR ${alias}.away_team_id = ?)`);
    values.push(filters.teamId, filters.teamId);
  }
  return { sql: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "", values };
}
