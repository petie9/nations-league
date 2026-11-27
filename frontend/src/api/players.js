import { queryString, requestJson } from "./client.js";

export function getPlayerFilters() {
  return requestJson("/api/v1/players/filters");
}

export function getPlayers(filters = {}) {
  return requestJson(`/api/v1/players${queryString(filters)}`);
}

export function getPlayerComparison(playerAId, playerBId) {
  return requestJson(
    `/api/v1/players/compare${queryString({ playerAId, playerBId })}`,
  );
}
