import { queryString, requestJson } from "./client.js";

export function getTeams() {
  return requestJson("/api/v1/teams");
}

export function getTeamHomeAway(teamId, filters = {}) {
  return requestJson(
    `/api/v1/teams/${encodeURIComponent(teamId)}/results${queryString(filters)}`,
  );
}

export function getTeamResultFilterOptions(teamId) {
  return requestJson(`/api/v1/teams/${encodeURIComponent(teamId)}/result-filter-options`);
}

export function getTeamTravel(teamId) {
  return requestJson(`/api/v1/teams/${encodeURIComponent(teamId)}/travel`);
}
