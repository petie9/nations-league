# Implementation Plan: Venue Outcome Map and Country Selection

**Branch**: `004-venue-outcome-map` | **Date**: 2026-11-27 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/004-venue-outcome-map/spec.md`

## Summary

Restore a conventional venue map and replace the country-rank overlay with one result-segmented point per venue. Extend the existing venue response with distinct group codes so each point can display the divisions/groups represented at that venue. Make the current country picker browseable without typing while retaining partial-name search, team venue highlighting, the selected team's group chart, map zoom, and separate selection for venues at shared coordinates. Reuse existing home-outcome data and Leaflet marker support; make no database migration or dependency addition.

## Technical Context

**Language/Version**: JavaScript ES modules; Node.js 24.x

**Primary Dependencies**: Vanilla JavaScript and CSS; Leaflet 1.9.4; Chart.js 4.5; Express 5.1; better-sqlite3 12.x; Vite 7.x. No new dependency is planned.

**Storage**: Existing SQLite archive. Venue outcomes, group codes, and picker choices are derived from existing matches, venues, teams, and standings; no new persisted data or migration.

**Testing**: Node.js built-in `node:test`; existing unit and HTTP integration tests; Vite production build; browser walkthrough in `quickstart.md`.

**Target Platform**: Existing desktop and mobile web dashboard; OpenStreetMap tiles require network access.

**Project Type**: Web application with `frontend/` and `backend/`.

**Performance Goals**: Preserve the existing browser performance checks (initial dashboard render under 3 seconds and common local filter under 1 second). Venue marker and group-code derivation must be bounded by the current archive size and must not add per-venue API requests.

**Constraints**: The active archive contains 54 participating teams and 104 completed matches. Only completed, score-complete venue matches contribute outcome segments. Existing city-level venue coordinates remain approximate. Keep tile attribution, chart behavior, and team selection semantics; remove only the country-rank map presentation and its unused geometry mapping. No schema migration, image processing, or album feature is in scope.

**Scale/Scope**: One tournament archive (54 teams, 104 completed matches, plus upcoming fixtures), a venue list, and one selected team's country-to-group view.

## Constitution Check

### Pre-design gate

- **I. Code Quality — PASS**: Reuse the existing venue service, outcome utility, picker, and map lifecycle; keep derived result/label logic small and testable.
- **II. Testing — PASS**: Add focused unit coverage for outcome segments and empty-query country suggestions, plus integration coverage for venue group-code aggregation and exclusion of incomplete matches.
- **III. Maintainability — PASS**: Keep the existing modular frontend/backend structure; reuse Leaflet and avoid a new mapping dependency or schema layer.
- **IV. Reliability — PASS**: Derive results only from completed score-complete matches; preserve approximate-location labels, no-data states, team highlights, and existing chart errors.

No constitution violations or unresolved design blockers were found.

## Project Structure

### Documentation (this feature)

```text
specs/004-venue-outcome-map/
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   └── venues-api.md
├── quickstart.md
└── tasks.md                 # Created by /speckit-tasks
```

### Source Code (repository root)

```text
backend/
├── src/services/venueService.js
└── tests/integration/venues.test.js

frontend/
├── src/
│   ├── components/countryPicker.js
│   ├── styles/main.css
│   ├── utils/standings.js
│   ├── utils/venues.js
│   └── views/venues.js
└── tests/venues.test.js

README.md
```

The existing country-area asset, its rank-classification helper, and its dedicated tests become unused when the choropleth is removed and should be retired as part of implementation. No database migration or new top-level project is needed.

**Structure Decision**: Extend existing modules where venue API data, picker behavior, and map rendering already live. Keep the public `/venues` response contract beside this plan because it gains derived group-code data; no route or persisted-schema change is required.

## Post-design Constitution Check

- **I. Code Quality — PASS**: Outcome segments and group-code derivation remain pure/derived operations; map rendering reuses existing location grouping and selection behavior.
- **II. Testing — PASS**: The planned validation covers mixed outcomes, no-data cases, duplicate group codes, shared coordinates, list browsing, and type-to-search.
- **III. Maintainability — PASS**: Existing Leaflet, API, and test patterns are reused; the removed country geometry and rank-specific UI are not left as dead runtime paths.
- **IV. Reliability — PASS**: The API contract distinguishes unavailable location/group data from known values, and marker labels expose outcomes without relying on color alone.

No design-stage constitution violations remain.
