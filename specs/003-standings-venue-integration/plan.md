# Implementation Plan: Standings and Venue Integration

**Branch**: `003-standings-venue-integration` (feature identifier; no Git branch was created)  
**Date**: 2026-11-27  
**Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/003-standings-venue-integration/spec.md`

## Summary

Move the existing reconstructed matchday chart into Venues and make country selection the shared entry point for venue highlighting and group history. Add a bounded standings-rank response for the map, a local licensed boundary asset and explicit national-team-to-area crosswalk, replace colored result rings with neutral selectable venue markers, remove the chart's generated data table, and move application navigation into a restrained left sidebar. Reuse Leaflet, Chart.js, the existing history calculation, API conventions, and SQLite data; no schema migration or new runtime dependency is planned.

The additional photo-album and image-processing text in the supplied context is unrelated to this approved feature and is out of scope.

## Technical Context

**Language/Version**: JavaScript ES modules; Node.js `>=24 <25`; browser JavaScript (ES6+)

**Primary Dependencies**: Vite 7, vanilla JavaScript, Express 5, better-sqlite3 12, Leaflet 1.9, Chart.js 4.5; all are already present

**Storage**: Existing SQLite tables for teams, standings, matches, and venues; a local, versioned GeoJSON asset for map areas; no new persisted database entities

**Testing**: Node.js built-in `node:test` unit and API integration tests; Vite production build; browser walkthrough for navigation, search, map, and chart behavior

**Target Platform**: Existing browser-based dashboard and Node.js API

**Project Type**: Modular web application with separate frontend and backend

**Performance Goals**: Load team/group rank data in one bounded request, load the selected group's history on selection, and load boundary geometry locally once; do not make a request per team, country, venue, or map feature

**Constraints**: Preserve the existing group-history response and venue-match behavior; use the same completed-match tie-break ordering as reconstructed history; match every displayed national team to a distinct map area where source geography supports it; leave unknown ranks or areas unclassified; include the selected boundary dataset's required attribution; retain OSM tile attribution and failure handling; do not add album, image, EXIF, thumbnail, or database-schema work

**Scale/Scope**: Current archive has 54 national teams across 14 groups; the map layer contains only the participating national-team areas and is loaded with the Venues view

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Code Quality**: PASS. Keep ranking aggregation, country-code crosswalk, chart rendering, map interaction, and application-shell layout in their established service, utility, component, view, and style modules.
- **II. Testing**: PASS. Add focused service/API tests for latest group ranks, unit tests for map-code/rank mapping and searchable selection, and browser validation for country coloring, chart relocation, and responsive navigation.
- **III. Maintainability**: PASS. Reuse Leaflet, Chart.js, the existing `standings/history` response, current venue API, and local test patterns; add no runtime dependency or database migration.
- **IV. Reliability**: PASS. Use completed-match rankings only, prevent stale chart responses from replacing the current selection, preserve existing venue details, and never infer missing geographic or standings data.
- **Scope**: PASS. The implementation is limited to the approved standings, venue map, country selector, navigation, and visual theme changes. The pasted photo-album requirements are unrelated and excluded.

## Phase 0: Research Decisions

See [research.md](./research.md). Research resolved the boundary-data source and licensing approach, the national-team code crosswalk, how to reuse the existing reconstructed ranking and history, chart accessibility after table removal, and the responsive navigation approach. No unresolved technical clarification remains.

## Phase 1: Design

### Data and API

- Add `GET /api/v1/standings/rankings` as one batch response containing each team's name and ID, group/league identity, latest reconstructed position, and latest completed matchday. Return a null position when a group has no completed matchday.
- Reuse the existing `GET /api/v1/standings/history?group=A1` endpoint when a country is selected. The returned history remains the chart's source and includes the other teams in that group.
- Reuse the existing venue API and its completed-match participation IDs. Keep venue selection/history behavior, but render venue markers neutrally instead of using the previous win/draw/loss rings.
- Package a simplified GeoJSON country-area asset locally. Its features use a tested crosswalk to the active archive's team codes, including separate areas for the UK home nations. Include source/license attribution in the map credits and README.
- Do not add a database migration, image-processing subsystem, or remote boundary-data request.

### Frontend

- Replace the Venues native flag selector with a name-only, type-to-search country input and selectable suggestions. Resolve the selected team to its group from the batch rank data.
- Color map areas by latest reconstructed position within each group: first place green-tinted, last place red, intermediate positions gray, and unavailable ranks neutral/unclassified. Keep the existing venue markers and popup actions neutral and selectable; continue highlighting a selected team's completed-match venues.
- Move the line-chart rendering into a focused chart component used by Venues. Retain the matchday series and current chart meaning. Suppress only this chart's generated data table and retain a meaningful accessible chart name/description.
- Remove the Standings view from primary navigation. Remove its direct chart-table rendering; retain shared standings data utilities needed by the chart.
- Restructure the application shell so primary navigation is a left sidebar on wide screens and a compact accessible side control on narrow screens. Use white and neutral-gray surfaces; preserve meaningful data colors and focus indicators.
- Keep map tile errors, no-results search, missing-rank, missing-geometry, empty-history, and chart-request errors explicit.

### Validation

- Unit tests cover completed-match latest ranks, missing histories, code-to-area crosswalks, rank color classes, name-only partial search, and chart data preservation.
- API integration tests cover all-group rank output, latest completed matchday, stable group membership, and exclusion of scheduled or score-incomplete matches.
- Browser walkthrough covers typed country search, country-area colors and legend, team venue highlights, correct group line chart, absence of the table and Standings navigation, map venue selection, and responsive left navigation.
- Run the focused tests, `npm test`, and `npm run build`.

### Constitution Re-check

- **I. Code Quality**: PASS. UI, API aggregation, map mapping, and chart rendering remain modular and reuse current helpers.
- **II. Testing**: PASS. The design includes focused tests for new ranking, mapping, selector, chart, and navigation behavior plus full-suite/build validation.
- **III. Maintainability**: PASS. Static licensed geometry and a local code crosswalk avoid per-feature network requests and runtime GIS dependencies.
- **IV. Reliability**: PASS. Missing data remains explicit; the API preserves existing history and venue contracts; stale selection responses are guarded.
- **Scope**: PASS. No album/image requirements, schema migration, or unrelated view redesign is included.

## Project Structure

### Documentation (this feature)

```text
specs/003-standings-venue-integration/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-changes.md
└── tasks.md              # Created by /speckit-tasks
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── api/routes/index.js
│   └── services/standingsHistoryService.js
└── tests/
    └── integration/standingsRankings.test.js

frontend/
├── public/data/nations-league-countries.geojson
├── src/
│   ├── components/
│   │   ├── countryPicker.js
│   │   └── standingsHistoryChart.js
│   ├── main.js
│   ├── styles/main.css
│   ├── utils/
│   │   ├── countryMap.js
│   │   └── standings.js
│   └── views/venues.js
└── tests/
    ├── countryMap.test.js
    ├── standings.test.js
    └── venues.test.js
```

**Structure Decision**: Keep the existing single-repository web application. Extend the existing standings-history service and router for a single all-groups rank response; keep data matching and chart formatting in frontend utilities/components; use Venues as the only view that hosts both map and group history. Remove the old standalone standings view from the navigation and retire its page renderer after extracting reusable chart rendering. Keep country geometry local, simplified, versioned, and independently testable.
