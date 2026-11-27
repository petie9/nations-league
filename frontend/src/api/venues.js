import { queryString, requestJson } from "./client.js";

export function getVenues() {
  return requestJson("/api/v1/venues");
}

export function getVenueMatches(venueId, page = 1, pageSize = 50) {
  return requestJson(`/api/v1/venues/${encodeURIComponent(venueId)}/matches${queryString({ page, pageSize })}`);
}

export function getAppConfig() {
  return requestJson("/api/v1/config");
}
