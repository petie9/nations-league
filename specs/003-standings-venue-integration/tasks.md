# Tasks: Standings and Venue Integration

**Input**: Design documents from `specs/003-standings-venue-integration/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/api-changes.md`, `quickstart.md`

**Scope note**: This feature reuses the existing SQLite schema and does not add photo-album, image import, EXIF, thumbnail, or album-grouping functionality. Those requirements in the supplied task-generation context are outside the approved feature specification.

**Tests**: Focused unit and API integration tests are included as required by the plan and project constitution. UI behavior is also checked with the browser walkthrough in `quickstart.md`.

## Phase 1: Setup

**Purpose**: Verify the existing project setup and avoid unnecessary dependencies.

- [X] T001 Verify `package.json` already provides the planned Node.js, Vite, Express, SQLite, Leaflet, Chart.js, test, and build setup; keep existing dependencies and do not add image-processing packages.

---

## Phase 2: Foundational

**Purpose**: Confirm shared data foundations before implementing the user stories.

- [X] T002 Confirm `backend/src/db/migrations/001-initial-schema.sql` provides the existing `teams`, `standings`, `matches`, and `venues` fields required by this feature; make no migration or schema changes because the data model requires no new persisted entity (depends on T001).

**Checkpoint**: Existing project and database foundations are confirmed; no new setup or schema migration is required.

---

## Phase 3: User Story 1 - Explore group rank and venue history by country (Priority: P1) 🎯 MVP

**Goal**: Let a user search for a national team by name and use one selection to see its group's reconstructed history, rank-colored map areas, and completed-match venue highlights.

**Independent Test**: In Venues, type part of a country name, select a result, and verify that suggestions and the selected value show names only; map areas use first/last/other rank colors; only that team's completed-match venues are highlighted; and the line chart shows all teams in the selected country's group. Clear the selection and verify the highlights and country-specific chart are cleared.

### Tests for User Story 1

- [X] T003 [P] [US1] Add API integration coverage in `backend/tests/integration/standingsRankings.test.js` for all-group membership, latest reconstructed positions, tie-break order, missing history, and exclusion of matches unless they satisfy `status = 'FINISHED'`, `matchday IS NOT NULL`, `home_score IS NOT NULL`, and `away_score IS NOT NULL`.
- [X] T004 [P] [US1] Add unit tests in `frontend/tests/countryMap.test.js` for explicit team-to-area mapping, first/last/other rank classes, unknown areas, and unavailable ranks remaining neutral.
- [X] T005 [P] [US1] Extend `frontend/tests/venues.test.js` to cover case-insensitive partial-name search, name-only suggestions, clearing a selected team, and highlighting venues only when the selected team participated in a completed match.

### Implementation for User Story 1

- [X] T006 [US1] Add a simplified local GeoJSON asset at `frontend/public/data/nations-league-countries.geojson` from a pinned `geoBoundaries` release; include only participating team areas, use distinct UK home-nation areas, record source-area identifiers, and do not infer missing geometry (depends on T002, T003, T004, and T005).
- [X] T007 [US1] Implement the explicit archive-team-code to GeoJSON feature crosswalk and rank classification in `frontend/src/utils/countryMap.js`; require a single mapped team identity per final feature and return an unavailable class for missing rank or geometry (depends on T004 and T006).
- [X] T008 [US1] Extend `backend/src/services/standingsHistoryService.js` with an all-groups latest-ranking calculation that reuses the established match reconstruction and tie-break ordering; return `latestMatchday: null` and null position/stat fields when a group has no completed, score-complete matchday (depends on T002 and T003).
- [X] T009 [US1] Add `GET /api/v1/standings/rankings` in `backend/src/api/routes/index.js` with no query parameters, standard `503 DATA_UNAVAILABLE` handling, and the response shape in `specs/003-standings-venue-integration/contracts/api-changes.md`; preserve all existing routes (depends on T008).
- [X] T010 [US1] Add a rankings API client function in `frontend/src/api/overview.js` that requests `/api/v1/standings/rankings` once and surfaces request failures rather than returning an empty success-shaped result (depends on T009).
- [X] T011 [US1] Extend `frontend/src/utils/standings.js` with case-insensitive partial matching over team display names and selected-team-to-group resolution using the rankings response; ensure picker labels use `teamName` only and never include `teamCode` or flags (depends on T005 and T010).
- [X] T012 [US1] Create `frontend/src/components/standingsHistoryChart.js` to turn the selected team's group's existing history response into the current matchday-position chart, retain all teams in the group, and expose explicit loading, empty-history, and request-error states (depends on T010).
- [X] T013 [US1] Add `frontend/src/components/countryPicker.js` and integrate it in `frontend/src/views/venues.js` to provide accessible type-to-search, name-only suggestions, no-results/clear-selection states, and selected-team resolution from rankings (depends on T011).
- [X] T014 [US1] Load the local GeoJSON in `frontend/src/views/venues.js`, render country areas with the rank classes from `frontend/src/utils/countryMap.js`, add the first/last/other legend, and keep selectable venue markers neutral rather than using outcome-colored rings (depends on T007 and T013).
- [X] T015 [US1] Connect country selection to team venue highlighting and `frontend/src/components/standingsHistoryChart.js` in `frontend/src/views/venues.js`; clear both when selection is cleared, preserve venue detail selection, guard against stale history responses, and show errors or unavailable data explicitly (depends on T012, T013, and T014).

**Checkpoint**: A country selection independently drives the venue map, rank styling, and that country's group history without changing existing venue details.

---

## Phase 4: User Story 2 - Keep the standings trend chart without its data table (Priority: P1)

**Goal**: Keep the reconstructed matchday chart accessible in Venues, remove its generated data table, and remove the separate Standings destination.

**Independent Test**: Select a country with group history in Venues and verify the group's line chart retains its matchday series, no reconstructed positions table is rendered, no Standings item is in primary navigation, and a group with no history shows a clear empty state.

### Tests for User Story 2

- [X] T016 [US2] Extend `frontend/tests/standings.test.js` with regression cases proving the selected group's chart data retains all teams and only returned matchdays, including an empty-history case; preserve the current chart meaning and ordering.

### Implementation for User Story 2

- [X] T017 [US2] Update `frontend/src/components/chartFactory.js` to support omitting the generated HTML data table for the standings-history chart only; keep tables for other charts and retain a meaningful accessible chart name/description without pointing `aria-describedby` at a removed table (depends on T016).
- [X] T018 [US2] Remove the Standings item and its renderer import from `frontend/src/main.js`, retire `frontend/src/views/standings.js` after its reusable chart behavior is served from Venues, and configure the Venues chart to omit the table (depends on T015 and T017).

**Checkpoint**: The group chart remains available through Venues, the reconstructed positions table is absent, and no separate Standings navigation item remains.

---

## Phase 5: User Story 3 - Navigate using a restrained side layout (Priority: P2)

**Goal**: Move primary navigation to the left on wide screens, keep it usable on narrow screens, and use restrained white-and-gray surfaces.

**Independent Test**: At desktop and narrow viewport sizes, verify primary navigation stays on the left or in its compact accessible form, all views remain reachable, navigation does not obscure the search/map/chart, and rank/data colors remain distinguishable.

### Implementation for User Story 3

- [X] T019 [US3] Restructure the application shell in `frontend/src/main.js` so the brand and primary navigation appear in a semantic left sidebar on wide screens and a keyboard-operable compact side control on narrow screens; keep the active-view indication and remove no views other than Standings (depends on T018).
- [X] T020 [US3] Update `frontend/src/styles/main.css` for the left sidebar, narrow-screen navigation behavior, visible focus states, and white/neutral-gray application surfaces while preserving rank and chart data colors (depends on T019).
- [X] T021 [US3] Run the desktop and narrow-screen navigation walkthrough from `specs/003-standings-venue-integration/quickstart.md`; verify every primary view remains reachable without covering the Venues search, map, or chart (depends on T020).

**Checkpoint**: Navigation is accessible at both viewport sizes and the application uses the requested restrained visual theme.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Document the changed behavior and validate the integrated feature.

- [X] T022 Update `README.md` to document the country-driven Venues chart, latest reconstructed country-area rank colors, neutral venue markers, name-only country search, and the exact pinned boundary source/license attribution; remove outdated descriptions of the Standings view and outcome-colored venue rings (depends on T018 and T020).
- [X] T023 Run `npm test` and `npm run build` from the repository root, then complete the remaining browser and boundary-attribution checks in `specs/003-standings-venue-integration/quickstart.md`; resolve all regressions without adding a database migration or unrelated photo-album functionality (depends on T021 and T022).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: T001 verifies the existing runtime and dependencies; no project initialization or new dependency is required.
- **Foundational (Phase 2)**: T002 depends on setup and confirms that the current SQLite schema already supports the feature.
- **User Story 1 (Phase 3)**: Depends on the foundation; it implements the map, rankings endpoint, country selection, venue highlighting, and group chart as the MVP.
- **User Story 2 (Phase 4)**: Depends on User Story 1 because its chart is now hosted by Venues; it removes the chart table and standalone Standings route.
- **User Story 3 (Phase 5)**: Depends on User Story 2 so the final navigation layout includes only the intended primary views.
- **Polish (Phase 6)**: Depends on all three stories; updates the README and runs the complete test/build/browser validation.

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2; no dependency on another user story.
- **US2 (P1)**: Depends on US1's Venues-hosted chart integration.
- **US3 (P2)**: Depends on US2's final primary navigation list.

### Parallel Opportunities

- T003, T004, and T005 are independent test additions and can run in parallel.
- After those tests, T006's boundary asset work and T008's backend ranking calculation can proceed in parallel; T007 follows T006 and T009 follows T008.
- T016 is a focused chart regression test and can be authored independently of other story-2 test work.
- Do not parallelize tasks that edit the same file: the Venues view tasks T013–T015 and navigation tasks T018–T020 have ordered dependencies.

### Parallel Example: User Story 1

```text
Task: T003 API ranking integration tests in backend/tests/integration/standingsRankings.test.js
Task: T004 country-area mapping tests in frontend/tests/countryMap.test.js
Task: T005 country-search and venue-highlight tests in frontend/tests/venues.test.js

After those tests are in place, independent implementation can begin:
Task: T006 local boundary asset in frontend/public/data/nations-league-countries.geojson
Task: T008 latest-rank service in backend/src/services/standingsHistoryService.js
```

## Implementation Strategy

### MVP First

1. Complete setup and schema compatibility checks (T001–T002).
2. Complete User Story 1 (T003–T015).
3. Validate the country picker, rank-colored areas, completed-match venue highlights, and selected-group chart independently.
4. Continue with User Story 2 to remove the standalone Standings route and chart table.

### Incremental Delivery

1. Deliver US1 as the functional MVP for country-based venue/rank/chart exploration.
2. Deliver US2 to remove the redundant table and Standings destination without changing other charts' accessible tables.
3. Deliver US3 to complete the sidebar and neutral visual theme.
4. Update the README and run full automated and browser validation.

## Notes

- Every task uses the required `- [ ] T### [P?] [US#?] description with file path` format.
- Tasks refer to the existing SQLite schema; the feature adds no persisted entity and requires no schema migration.
- Use only the pinned boundary source and recorded license metadata; do not fabricate unsupported country geometry or rank data.
- The unrelated album, image-import, EXIF, thumbnail, and date-grouping requests are intentionally excluded by the approved feature scope.
