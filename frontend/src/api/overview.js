import { queryString, requestJson } from "./client.js";

export function getOverview(filters = {}) {
  return requestJson(`/api/v1/overview${queryString(filters)}`);
}

export function getTeamAttemptsGoals() {
  return requestJson("/api/v1/overview/team-attempts-goals");
}

export function getStandings(filters = {}) {
  return requestJson(`/api/v1/standings${queryString(filters)}`);
}

export function getStandingsHistory(filters = {}) {
  return requestJson(`/api/v1/standings/history${queryString(filters)}`);
}

export function getStandingsRankings() {
  return requestJson("/api/v1/standings/rankings");
}
