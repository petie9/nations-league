# Research: Venue Outcome Map and Country Selection

**Date**: 2026-11-27  
**Scope**: Restore venue markers with home-result segments, show venue group codes, and allow country selection by browsing or typing.

## Decisions

### Reuse existing venue outcome data

- **Decision**: Use the existing `homeMatchOutcomes` array from `GET /api/v1/venues` for marker segments; continue to exclude non-finished matches and matches without both scores.
- **Rationale**: `backend/src/services/venueService.js` already derives the home team's outcome for each finished score-complete match. `frontend/src/utils/venues.js` already maps `HOME_WIN`, `DRAW`, and `AWAY_WIN` to green, gray, and red segments through `createOutcomeSegments`.
- **Alternatives considered**: Recompute outcomes in the browser or request match history once per venue. Both duplicate logic or add avoidable request fan-out.
- **Evidence**: `backend/src/services/venueService.js`, `backend/tests/integration/venues.test.js`, and `frontend/src/utils/venues.js`.

### Add derived group codes to the venue response

- **Decision**: Extend each `/venues` item with `groupCodes`, containing distinct group codes from its finished matches with a known group, whether or not its score is available. Derive a display code such as `A1` from the existing group identity `Group A1`; omit missing or unrecognized group identities. Return codes in deterministic code order.
- **Rationale**: The existing `/venues` response already provides score-complete venue outcomes and team participants, but not competition group labels. The match rows already contain `group_name`; deriving codes independently of score availability accurately identifies all completed group fixtures while keeping the UI from making a request per match or venue. No schema migration is required.
- **Alternatives considered**: Request and aggregate full match histories in the browser (unnecessary data volume and requests); store group codes on venues (incorrect because one venue can host several groups); infer codes from the venue city (not reliable).
- **Evidence**: `backend/src/services/venueService.js` currently builds score-complete outcome lists per venue; `backend/src/db/repositories/matchRepository.js` serializes `groupName`; `backend/src/services/groupResolver.js` recognizes canonical `Group X` names and short codes.

### Keep the normal basemap and render segmented venue points

- **Decision**: Remove country-area ranking fills and use the existing Leaflet marker/div-icon flow for venue points. Render one equal-sized colored segment per outcome around a central label containing the venue's distinct group codes. Keep separate venue buttons for multiple stadiums at the same coordinates.
- **Rationale**: `frontend/src/views/venues.js` already groups venues by coordinate, keeps distinct venue buttons in the map icon, uses a popup for shared locations, and enables map zoom. The installed Leaflet version supports custom div icons without a plugin. CSS `conic-gradient()` is broadly available and can display categorical ring segments while the central label remains separate text.
- **Alternatives considered**: Keep the GeoJSON choropleth (contradicts the requested map); add a marker/choropleth dependency (duplicates installed Leaflet); merge all venues at a shared point (loses individual stadium results).
- **Sources**:
  - [Leaflet 1.9.4 API reference](https://leafletjs.com/reference-1.9.4.html#divicon) documents the custom marker icon approach.
  - [MDN: `conic-gradient()`](https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/conic-gradient) describes the circular color-stop rendering and broad browser availability.
  - Existing implementation: `frontend/src/views/venues.js`, `frontend/src/utils/venues.js`, and `frontend/src/styles/main.css`.

### Make the country picker browseable without losing search

- **Decision**: Keep the existing accessible combobox and name-only options. When the input is focused or opened with an empty query, display all participating countries; typing continues to filter options case-insensitively. Preserve keyboard navigation, selection, clear behavior, venue highlighting, and group-chart selection.
- **Rationale**: The current picker already implements name-only labels, keyboard controls, partial matching, and selection callbacks. Its only missing behavior is opening options for an empty query; this is a focused extension rather than a second selector.
- **Alternatives considered**: Replace it with a non-searchable select (loses fast search), or add an independent country list and input (duplicates state and selection handling).
- **Evidence**: `frontend/src/components/countryPicker.js`, `frontend/src/utils/standings.js`, and `frontend/tests/venues.test.js`.

### Remove the obsolete rank-area layer

- **Decision**: Stop fetching or rendering the country GeoJSON, remove the rank legend and country-map crosswalk module, and retire the now-unused GeoJSON asset and its dedicated tests. Keep the rankings endpoint/client because it still supplies team names and group membership to the country picker and chart.
- **Rationale**: The map no longer uses country rank fills, but the selected-country group chart still depends on team-to-group ranking data. Removing only dead map-specific code avoids a runtime asset request and stale attribution.
- **Alternatives considered**: Leave unused polygon code and asset in place (dead code and confusing map attribution); remove the rankings endpoint (breaks the country-driven chart).
- **Evidence**: `frontend/src/views/venues.js`, `frontend/src/utils/countryMap.js`, `frontend/tests/countryMap.test.js`, and `frontend/src/api/overview.js`.

## Constraints and Non-Goals

- Do not add a database migration, mapping plugin, new API route, or image/album processing.
- Keep city-level coordinates labelled approximate; do not claim that a city coordinate pinpoints a stadium.
- The outcome ring is based on the home team's result, even if the country currently selected in the picker is the away team.
- Group codes in marker labels represent matches at the venue; the team picker remains an independent filter/highlight and chart selection.
- Preserve OpenStreetMap tile attribution and current map tile failure handling.
