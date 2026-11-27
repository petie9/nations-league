import assert from "node:assert/strict";
import test from "node:test";
import { getCountrySuggestions } from "../src/utils/standings.js";
import {
  createVenueMarkerViewModel,
  createVenueViewModel,
  groupVenuesByLocation,
  getMapTileFailureMessage,
  isVenueHighlightedForTeam,
  selectVenue,
} from "../src/utils/venues.js";

const venues = [
  {
    venueId: 1,
    stadiumName: "Wembley Stadium",
    city: "London",
    countryCode: "ENG",
    latitude: 51.5,
    longitude: -0.12,
    locationPrecision: "approximate_city",
  },
  {
    venueId: 2,
    stadiumName: "Unknown Ground",
    city: null,
    countryCode: null,
    latitude: null,
    longitude: null,
    locationPrecision: "unavailable",
  },
];

test("selects venues and labels city-level points as approximate", () => {
  assert.equal(selectVenue(venues, 2).stadiumName, "Unknown Ground");
  const view = createVenueViewModel(venues[0]);
  assert.equal(view.canShowMarker, true);
  assert.equal(view.locationLabel, "Approximate host-city location");
});

test("keeps unavailable locations in the venue list without drawing a marker", () => {
  const view = createVenueViewModel(venues[1]);
  assert.equal(view.canShowMarker, false);
  assert.equal(view.locationLabel, "Location unavailable");
  assert.equal(selectVenue(venues, 999), null);
});

test("groups distinct stadiums at shared coordinates without merging their identities", () => {
  const firstVenue = {
    ...venues[0],
    venueId: 3,
    stadiumName: "Stadium One",
    homeMatchOutcomes: ["HOME_WIN"],
    groupCodes: ["A1"],
  };
  const secondVenue = {
    ...venues[0],
    venueId: 4,
    stadiumName: "Stadium Two",
    homeMatchOutcomes: ["DRAW", "AWAY_WIN"],
    groupCodes: ["B2"],
  };
  const groups = groupVenuesByLocation([firstVenue, secondVenue]);

  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].venues.map(({ venueId, homeMatchOutcomes, groupCodes }) => ({
    venueId,
    homeMatchOutcomes,
    groupCodes,
  })), [
    { venueId: 3, homeMatchOutcomes: ["HOME_WIN"], groupCodes: ["A1"] },
    { venueId: 4, homeMatchOutcomes: ["DRAW", "AWAY_WIN"], groupCodes: ["B2"] },
  ]);
});

test("builds segmented marker data and readable home outcome counts", () => {
  const marker = createVenueMarkerViewModel({
    homeMatchOutcomes: ["HOME_WIN", "DRAW", "AWAY_WIN", "HOME_WIN", "UNKNOWN"],
    groupCodes: ["B2", "A1", "A1"],
  });

  assert.deepEqual(marker.segments.map(({ outcome, color }) => [outcome, color]), [
    ["HOME_WIN", "#2a9d8f"],
    ["DRAW", "#8492a0"],
    ["AWAY_WIN", "#dc2626"],
    ["HOME_WIN", "#2a9d8f"],
  ]);
  assert.deepEqual(marker.groupCodes, ["A1", "B2"]);
  assert.equal(marker.groupLabel, "A1 · B2");
  assert.deepEqual(marker.outcomeCounts, { wins: 2, draws: 1, losses: 1 });
  assert.equal(marker.outcomeSummary, "Home record: 2 wins, 1 draw, 1 loss");
  assert.equal(marker.ringGradient.match(/transparent/g).length, marker.segments.length);
});

test("does not invent outcome segments or group labels for missing or unknown data", () => {
  const marker = createVenueMarkerViewModel({
    homeMatchOutcomes: ["UNKNOWN"],
    groupCodes: [null, "", "Group X9"],
  });

  assert.deepEqual(marker.segments, []);
  assert.deepEqual(marker.groupCodes, []);
  assert.equal(marker.groupLabel, "Group codes unavailable");
  assert.deepEqual(marker.outcomeCounts, { wins: 0, draws: 0, losses: 0 });
  assert.equal(marker.outcomeSummary, "Home record: 0 wins, 0 draws, 0 losses");
});

test("searches country names case-insensitively and returns name-only suggestions", () => {
  const rankings = {
    groups: [{
      leagueName: "League A",
      groupName: "Group A1",
      teams: [
        { teamId: 1, teamName: "England", teamCode: "ENG" },
        { teamId: 2, teamName: "France", teamCode: "FRA" },
      ],
    }],
  };

  assert.deepEqual(getCountrySuggestions(rankings, "ngl"), [
    { teamId: 1, teamName: "England", leagueName: "League A", groupName: "Group A1" },
  ]);
  assert.deepEqual(
    getCountrySuggestions(rankings, "").map(({ teamName }) => teamName),
    ["England", "France"],
  );
});

test("highlights a venue only when the selected team participated there", () => {
  const venue = { ...venues[0], participatingTeamIds: [1, 2] };
  assert.equal(isVenueHighlightedForTeam(venue, 2), true);
  assert.equal(isVenueHighlightedForTeam(venue, "2"), true);
  assert.equal(isVenueHighlightedForTeam(venue, 3), false);
  assert.equal(isVenueHighlightedForTeam(venue, null), false);
});

test("explains tile-layer failures while keeping the venue list available", () => {
  assert.match(getMapTileFailureMessage(), /venue list below/i);
});
