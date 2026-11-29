import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getOverview, getStandingsRankings } from "../api/overview.js";
import { getAppConfig, getVenueMatches, getVenues } from "../api/venues.js";
import { getTeamTravel } from "../api/teams.js";
import { createCountryPicker } from "../components/countryPicker.js";
import { createStandingsHistoryChart } from "../components/standingsHistoryChart.js";
import { renderTeamGoalsStreamgraph } from "../components/teamGoalsStreamgraph.js";
import { renderTeamTravel } from "../components/teamTravel.js";
import { createTeamGoalTrend } from "../utils/teamGoalTrends.js";
import { createTravelModel } from "../utils/teamTravel.js";
import { renderTeamComparisonView } from "./team-comparison.js";
import {
  createVenueMarkerViewModel,
  createVenueViewModel,
  getMapTileFailureMessage,
  groupVenuesByLocation,
  isVenueHighlightedForTeam,
  selectVenue,
} from "../utils/venues.js";

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function venueLabel(venue) {
  const place = [venue.city, venue.countryCode].filter(Boolean).join(", ");
  return place ? `${venue.stadiumName} — ${place}` : venue.stadiumName;
}

function outcomeRing(viewModel) {
  const ring = node("span", "venue-outcome-ring");
  if (viewModel.ringGradient) {
    ring.style.setProperty("--venue-outcome-gradient", viewModel.ringGradient);
  } else {
    ring.classList.add("venue-outcome-ring-empty");
  }
  ring.append(node("span", "venue-marker-label", viewModel.groupCodes.join(" · ")));
  ring.setAttribute("aria-hidden", "true");
  return ring;
}

function matchItem(match) {
  const item = node("li", "venue-match");
  const teams = `${match.homeTeam.teamName} ${match.homeScore}–${match.awayScore} ${match.awayTeam.teamName}`;
  const title = node("strong", "", teams);
  const details = node(
    "span",
    "",
    `${match.kickoffDate}${match.attendance === null ? "" : ` · Attendance ${new Intl.NumberFormat("en").format(match.attendance)}`}`,
  );
  item.append(title, details);
  return item;
}

function venuePopup(venues, select) {
  const popup = node("div", "map-popup");
  for (const venue of venues) {
    const viewModel = createVenueMarkerViewModel(venue);
    const row = node("div", "map-popup-venue");
    row.append(outcomeRing(viewModel));
    const details = node("span", "map-popup-details");
    details.append(
      node("strong", "", venue.stadiumName),
      node("span", "", venueLabel(venue)),
      node("span", "", `Groups: ${viewModel.groupCodes.length ? viewModel.groupCodes.join(", ") : "unavailable"}`),
      node("span", "", viewModel.outcomeSummary),
    );
    const button = node("button", "map-popup-select", "View matches");
    button.type = "button";
    button.addEventListener("click", () => select(venue.venueId));
    row.append(details, button);
    popup.append(row);
  }
  return popup;
}

function venueOutcomeDetails(venue) {
  const viewModel = createVenueMarkerViewModel(venue);
  const details = node("div", "venue-outcome-details");
  details.append(
    node("p", "", `Groups: ${viewModel.groupCodes.length ? viewModel.groupCodes.join(", ") : "unavailable"}`),
    node("p", "", viewModel.outcomeSummary),
  );
  return details;
}

export async function renderVenuesView(container, { signal } = {}) {
  const section = node("section", "view view-venues");
  section.append(node("p", "eyebrow", "Geographic exploration"));
  section.append(node("h1", "view-title", "Stadiums and venues"));
  section.append(node(
    "p",
    "view-intro",
    "Explore host cities, home results, group codes, and completed matches associated with each stadium.",
  ));
  const layout = node("div", "venue-layout");
  const mapColumn = node("section", "panel venue-map-panel");
  mapColumn.append(node("h2", "", "Venue map"));
  const teamFilter = node("div", "venue-team-filter");
  const pickerHost = node("div", "country-picker-host");
  teamFilter.append(pickerHost);
  const mapStatus = node("p", "view-status");
  mapStatus.setAttribute("role", "status");
  const mapHost = node("div", "venue-map");
  mapHost.setAttribute("aria-label", "Map of approximate host-city match venues");
  const travelStatus = node("p", "view-status", "Select a country to see its journey.");
  travelStatus.setAttribute("role", "status");
  const travelContent = node("div", "team-travel-content");
  mapColumn.append(teamFilter, mapStatus, mapHost, travelStatus, travelContent);

  const listColumn = node("section", "panel venue-list-panel");
  listColumn.append(node("h2", "", "Venue list"));
  const venueList = node("ul", "venue-list");
  const detail = node("section", "venue-detail");
  detail.setAttribute("aria-live", "polite");
  listColumn.append(venueList, detail);
  layout.append(mapColumn, listColumn);
  const chartHost = node("div", "standings-history-host");
  const teamResultsHost = node("div", "venue-team-results");
  const groupGoalsPanel = node("section", "panel venue-group-goals-panel");
  const groupGoalsHeading = node("h2", "", "Goals across matchdays");
  groupGoalsHeading.id = "venue-group-goals-heading";
  const groupGoalsStatus = node("p", "view-status", "Select a country to view its group's goal trend.");
  groupGoalsStatus.id = "venue-group-goals-status";
  groupGoalsStatus.setAttribute("role", "status");
  const groupGoalsNotice = node("p", "team-goal-trend-notice");
  groupGoalsNotice.id = "venue-group-goals-notice";
  groupGoalsNotice.hidden = true;
  const groupGoalsChartHost = node("div", "team-goals-streamgraph");
  groupGoalsChartHost.id = "venue-group-goals-chart";
  groupGoalsPanel.append(groupGoalsHeading, groupGoalsStatus, groupGoalsNotice, groupGoalsChartHost);
  section.append(layout, chartHost, groupGoalsPanel, teamResultsHost);
  container.replaceChildren(section);

  let active = true;
  let map = null;
  let historyChart = null;
  let venueDetailVersion = 0;
  let travelVersion = 0;
  let groupGoalsVersion = 0;
  let cleanupGroupGoals = null;
  let teamResults = null;
  function clearGroupGoalsOutput() {
    cleanupGroupGoals?.();
    cleanupGroupGoals = null;
    groupGoalsChartHost.replaceChildren();
    groupGoalsNotice.textContent = "";
    groupGoalsNotice.hidden = true;
  }
  const preventPageScroll = (event) => event.preventDefault();
  function cleanup() {
    if (!active) return;
    active = false;
    venueDetailVersion++;
    travelVersion++;
    groupGoalsVersion++;
    signal?.removeEventListener("abort", cleanup);
    clearGroupGoalsOutput();
    teamResults?.cleanup();
    historyChart?.destroy();
    mapHost.removeEventListener("wheel", preventPageScroll, true);
    map?.stop();
    map?.remove();
  }
  if (signal?.aborted) {
    cleanup();
    return cleanup;
  }
  signal?.addEventListener("abort", cleanup, { once: true });
  const [venueResponse, appConfig] = await Promise.all([getVenues(), getAppConfig()]);
  if (!active) return cleanup;
  const venues = venueResponse.data;
  const mapMessages = [];
  function addMapMessage(message, isError = false) {
    if (!active) return;
    mapMessages.push(message);
    mapStatus.textContent = mapMessages.join(" ");
    if (isError) mapStatus.classList.add("status-error");
  }

  let rankings = { groups: [] };
  try {
    rankings = (await getStandingsRankings()).data;
  } catch (error) {
    addMapMessage(error.message, true);
  }
  if (!active) return cleanup;
  teamResults = renderTeamComparisonView(teamResultsHost);

  map = L.map(mapHost, { scrollWheelZoom: true }).setView([49.5, 15], 4);
  mapHost.addEventListener("wheel", preventPageScroll, { capture: true, passive: false });
  map.on("popupopen", (event) => {
    const popupContent = event.popup.getElement()?.querySelector(".leaflet-popup-content");
    if (popupContent) L.DomEvent.off(popupContent, "wheel", L.DomEvent.stopPropagation);
  });
  const markers = new Map();
  const travelLayer = L.layerGroup().addTo(map);
  let selectedTeamId = null;
  const tileLayer = L.tileLayer(appConfig.mapTileUrl, {
    attribution: "&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap contributors</a>",
    maxZoom: 18,
  });
  let tileFailed = false;
  tileLayer.on("tileerror", () => {
    if (!tileFailed) addMapMessage(getMapTileFailureMessage(), true);
    tileFailed = true;
  });
  tileLayer.addTo(map);

  historyChart = createStandingsHistoryChart(chartHost);
  historyChart.clear();
  async function loadGroupGoals(team) {
    const version = ++groupGoalsVersion;
    clearGroupGoalsOutput();
    groupGoalsStatus.classList.remove("status-error");
    if (!team) {
      groupGoalsHeading.textContent = "Goals across matchdays";
      groupGoalsStatus.textContent = "Select a country to view its group's goal trend.";
      return;
    }

    const group = rankings.groups.find((item) => (
      item.leagueName === team.leagueName && item.groupName === team.groupName
    ));
    if (!group) {
      groupGoalsHeading.textContent = "Goals across matchdays";
      groupGoalsStatus.textContent = `No competition group is available for ${team.teamName}.`;
      return;
    }

    groupGoalsHeading.textContent = `${group.groupName} — ${group.leagueName}: goals across matchdays`;
    groupGoalsStatus.textContent = `Loading ${group.groupName} (${group.leagueName}) goal trend…`;
    try {
      const response = await getOverview({ league: group.leagueName, group: group.groupName });
      if (!active || version !== groupGoalsVersion) return;
      const rows = response?.data?.teamGoalsByMatchday;
      if (!Array.isArray(rows)) {
        throw new Error("Group goal data is unavailable.");
      }

      const trend = createTeamGoalTrend(group, rows);
      cleanupGroupGoals = renderTeamGoalsStreamgraph(groupGoalsChartHost, trend);
      if (trend.unknownMatchdayGoals) {
        groupGoalsNotice.textContent = `${trend.unknownMatchdayGoals} goal${trend.unknownMatchdayGoals === 1 ? "" : "s"} from matches with an unknown matchday excluded from this chart.`;
        groupGoalsNotice.hidden = false;
      }
      if (!trend.hasNumberedMatchdays) {
        groupGoalsStatus.textContent = `No numbered goal data is available for ${group.groupName} (${group.leagueName}).`;
      } else if (!trend.hasScoredGoals) {
        groupGoalsStatus.textContent = `No goals were scored on the numbered matchdays for ${group.groupName} (${group.leagueName}).`;
      } else {
        groupGoalsStatus.textContent = `Showing ${trend.teams.length} teams in ${group.groupName} (${group.leagueName}) across ${trend.matchdays.length} matchdays.`;
      }
    } catch (error) {
      if (!active || version !== groupGoalsVersion) return;
      clearGroupGoalsOutput();
      groupGoalsStatus.textContent = error.message;
      groupGoalsStatus.classList.add("status-error");
    }
  }
  function updateTeamHighlights() {
    for (const button of section.querySelectorAll(".venue-select, .venue-map-marker")) {
      const venue = selectVenue(venues, button.dataset.venueId);
      const highlighted = selectedTeamId !== null && isVenueHighlightedForTeam(venue, selectedTeamId);
      button.classList.toggle("team-highlight", highlighted);
      button.classList.toggle("team-muted", selectedTeamId !== null && !highlighted);
    }
  }

  async function loadTravel(team) {
    const version = ++travelVersion;
    travelLayer.clearLayers();
    travelContent.replaceChildren();
    travelStatus.classList.remove("status-error");
    if (!team) {
      travelStatus.textContent = "Select a country to see its journey.";
      return;
    }
    travelStatus.textContent = "Loading journey…";
    try {
      const { data } = await getTeamTravel(team.teamId);
      if (!active || version !== travelVersion) return;
      const model = createTravelModel(data);
      const legLayers = new Map();
      for (const stop of model.stops) {
        if (!stop.coordinates) continue;
        L.marker(stop.coordinates, {
          interactive: false,
          icon: L.divIcon({ className: "journey-stop", html: "", iconSize: [24, 24] }),
        }).addTo(travelLayer);
      }
      for (const leg of model.legs) {
        if (!leg.coordinates) continue;
        const layer = leg.zeroDistance
          ? L.circleMarker(leg.coordinates[0], { radius: 16, className: "journey-zero", interactive: false, color: "#b45309", weight: 3, fillOpacity: 0 })
          : L.polyline(leg.coordinates, { className: "journey-path", interactive: false, color: "#176b70", weight: 4, opacity: 0.75 });
        layer.addTo(travelLayer);
        legLayers.set(leg.index, layer);
      }
      renderTeamTravel(travelContent, model, (index) => {
        for (const [legIndex, layer] of legLayers) {
          layer.setStyle({ weight: legIndex === index ? 7 : 3, opacity: legIndex === index ? 1 : 0.65 });
        }
      });
      travelStatus.textContent = "";
      const points = model.stops.flatMap((stop) => stop.coordinates ? [stop.coordinates] : []);
      if (points.length) map.fitBounds(points, { padding: [35, 35], maxZoom: 7, animate: false });
    } catch (error) {
      if (!active || version !== travelVersion) return;
      travelLayer.clearLayers();
      travelContent.replaceChildren();
      travelStatus.textContent = error.message;
      travelStatus.classList.add("status-error");
    }
  }

  createCountryPicker(pickerHost, (team) => {
    selectedTeamId = team?.teamId ?? null;
    teamResults.setTeam(team);
    updateTeamHighlights();
    if (team) {
      historyChart.show(team);
    } else {
      historyChart.clear();
    }
    loadTravel(team);
    loadGroupGoals(team);
  }).setRankings(rankings);

  if (!venues.some((venue) => createVenueViewModel(venue).canShowMarker)) {
    addMapMessage("No verified approximate city locations are available for these venues.");
  }

  async function select(venueId) {
    const venue = selectVenue(venues, venueId);
    if (!venue) return;
    const requestVersion = ++venueDetailVersion;
    const viewModel = createVenueViewModel(venue);
    for (const button of venueList.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(Number(button.dataset.venueId) === venue.venueId));
    }

    detail.replaceChildren(
      node("h3", "", venue.stadiumName),
      node("p", "venue-place", viewModel.placeLabel),
      node("p", "location-precision", viewModel.locationLabel),
      venueOutcomeDetails(venue),
      node("p", "view-status", "Loading completed match history…"),
    );
    if (viewModel.canShowMarker) {
      map.setView(
        [venue.latitude, venue.longitude],
        Math.max(map.getZoom(), 7),
        { animate: false },
      );
      markers.get(venue.venueId)?.openPopup();
    }

    try {
      const response = await getVenueMatches(venue.venueId);
      if (!active || requestVersion !== venueDetailVersion) return;
      const matchList = node("ul", "venue-match-list");
      for (const match of response.data) matchList.append(matchItem(match));
      detail.replaceChildren(
        node("h3", "", venue.stadiumName),
        node("p", "venue-place", viewModel.placeLabel),
        node("p", "location-precision", viewModel.locationLabel),
        venueOutcomeDetails(venue),
        response.data.length ? matchList : node("p", "view-status", "No completed matches are recorded for this venue."),
      );
    } catch (error) {
      if (!active || requestVersion !== venueDetailVersion) return;
      detail.replaceChildren(
        node("h3", "", venue.stadiumName),
        node("p", "status-error", error.message),
      );
    }
  }

  for (const venue of venues) {
    const item = node("li");
    const button = node("button", "venue-select", venueLabel(venue));
    button.type = "button";
    button.dataset.venueId = String(venue.venueId);
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => select(venue.venueId));
    item.append(button);
    venueList.append(item);
  }

  updateTeamHighlights();
  for (const location of groupVenuesByLocation(venues)) {
    const markerContents = node("div", "venue-marker-group");
    L.DomEvent.disableClickPropagation(markerContents);
    for (const venue of location.venues) {
      const viewModel = createVenueMarkerViewModel(venue);
      const markerButton = node("button", "venue-map-marker");
      markerButton.type = "button";
      markerButton.dataset.venueId = String(venue.venueId);
      const groups = viewModel.groupCodes.length ? viewModel.groupCodes.join(", ") : "unavailable";
      markerButton.setAttribute(
        "aria-label",
        `View ${venue.stadiumName}; ${viewModel.outcomeSummary}; groups: ${groups}`,
      );
      markerButton.title = `${venueLabel(venue)} — ${viewModel.outcomeSummary}; groups: ${groups}`;
      markerButton.append(outcomeRing(viewModel));
      markerButton.addEventListener("click", () => select(venue.venueId));
      markerContents.append(markerButton);
    }

    const marker = L.marker([location.latitude, location.longitude], {
      icon: L.divIcon({
        className: "venue-location-icon",
        html: markerContents,
        iconSize: null,
        iconAnchor: null,
      }),
    }).addTo(map);
    marker.bindPopup(venuePopup(location.venues, select));
    for (const venue of location.venues) markers.set(venue.venueId, marker);
  }

  if (tileFailed) addMapMessage(getMapTileFailureMessage(), true);
  if (venues.length === 0) {
    venueList.append(node("li", "empty-state", "No venues with completed matches are available."));
  } else {
    select(venues[0].venueId);
  }

  return cleanup;
}
