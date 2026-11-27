# Tasks: Venue Outcome Map and Country Selection

**Input**: Design documents from `specs/004-venue-outcome-map/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/venues-api.md`, and `quickstart.md`

**Scope note**: The supplied task-generation context mentions image albums, EXIF extraction, thumbnails, and album grouping. Those are unrelated to this feature and are excluded. The existing SQLite schema already contains the required match, group, venue, score, and location fields; verify compatibility but do not add a migration.

**Tests**: Focused unit and API integration tests are included, as required by the plan and project constitution. The browser walkthrough validates map and picker interactions.

## Phase 1: Setup

**Purpose**: Confirm the existing project setup is sufficient; do not add dependencies.

- [X] T001 Verify `package.json` provides the existing Node.js, Vite, Leaflet, Express, SQLite, and `node:test` setup; do not add dependencies or image-processing packages.

---

## Phase 2: Foundational

**Purpose**: Confirm existing persisted data supports the feature before user-story work.

- [X] T002 Confirm `backend/src/db/migrations/001-initial-schema.sql` contains `matches.venue_id`, `matches.status`, `matches.home_score`, `matches.away_score`, `matches.group_name`, and existing venue location/precision fields; make no schema changes because the feature derives its data from these fields (depends on T001).

**Checkpoint**: Existing storage and project dependencies are confirmed; no database migration or new package is required.

---

## Phase 3: User Story 1 - Read venue outcomes on a normal map (Priority: P1) 🎯 MVP

**Goal**: Replace country-rank area coloring with venue points whose rings show completed home outcomes and whose centers show the venue's distinct group codes.

**Independent Test**: Compare venue points to `/api/v1/venues` and completed match records. Verify one ring segment per completed score-complete match, correct green/red/gray outcome colors, distinct center group codes, and no standings-colored country areas.

### Tests for User Story 1

- [X] T003 [P] [US1] Extend API integration coverage in `backend/tests/integration/venues.test.js` to verify deterministic, deduplicated `groupCodes` from finished matches with known groups (including score-incomplete matches), while `homeMatchOutcomes` includes only finished matches with both scores and excludes scheduled fixtures.
- [X] T004 [P] [US1] Add unit tests in `frontend/tests/venues.test.js` for one marker segment per `HOME_WIN`, `DRAW`, and `AWAY_WIN`, correct green/gray/red colors, deduplicated group labels, readable W-D-L text, and empty or unknown data.

### Implementation for User Story 1

- [X] T005 [P] [US1] Extend `backend/src/services/venueService.js` to add sorted, distinct `groupCodes` from finished venue matches with recognized `group_name` values, including matches with missing scores; preserve `homeMatchOutcomes` ordering and its score-complete-only rule (depends on T003).
- [X] T006 [P] [US1] Add `createVenueMarkerViewModel` in `frontend/src/utils/venues.js` to derive outcome segments, distinct group-code labels, and accessible home win/draw/loss counts from a venue response item (depends on T004).
- [X] T007 [US1] Update `frontend/src/views/venues.js` to render each venue as a selectable result-segmented point with its group-code center label; remove the country GeoJSON fetch, rank-colored area layer, and rank legend while preserving the basemap, zoom, selected-country highlighting, and group chart (depends on T005 and T006).
- [X] T008 [US1] Update marker styles in `frontend/src/styles/main.css` to display an outcome-colored segmented ring around a readable center label, preserve visible focus/hover and selected-team highlighting, and remove country-rank legend styles (depends on T007).
- [X] T009 [US1] Remove the unused rank-map crosswalk, its tests, and its GeoJSON asset from `frontend/src/utils/countryMap.js`, `frontend/tests/countryMap.test.js`, and `frontend/public/data/nations-league-countries.geojson` after confirming no runtime references remain (depends on T007 and T008).

**Checkpoint**: The map uses venue points, each completed home result has a matching ring segment, and venue group codes remain visible without country-rank shading.

---

## Phase 4: User Story 2 - Select a country from a list or by typing (Priority: P1)

**Goal**: Let users browse all participating country options without typing while preserving partial-name search, selection, venue highlighting, and the selected country's group chart.

**Independent Test**: Open the picker with an empty query and select a country from the list; repeat with a partial name. Confirm name-only options, correct venue highlights, correct group chart, and a working clear/no-results flow.

### Tests for User Story 2

- [X] T010 [P] [US2] Extend `frontend/tests/standings.test.js` to verify an empty country query returns every participating team in stable name order and partial queries still return only case-insensitive name matches.

### Implementation for User Story 2

- [X] T011 [US2] Update `getCountrySuggestions` in `frontend/src/utils/standings.js` to return all participating teams for an empty query and preserve case-insensitive partial matching, name-only labels, and stable ordering (depends on T010).
- [X] T012 [US2] Update `frontend/src/components/countryPicker.js` so focusing or opening the empty search field displays the full country list without auto-opening on initial page load; preserve keyboard navigation, selection, clear behavior, no-results messaging, and name-only options (depends on T011).

**Checkpoint**: Users can choose a country by browsing or typing; selection continues to drive the correct team highlight and group chart.

---

## Phase 5: User Story 3 - Explore and distinguish nearby venues (Priority: P2)

**Goal**: Preserve zoom/pan and make each stadium at a shared map coordinate independently inspectable, with its own outcomes, group codes, and match history.

**Independent Test**: Zoom and pan to a shared venue location such as Budapest, select each stadium, and verify its result ring, group codes, and completed match history are not merged with another stadium.

### Tests for User Story 3

- [X] T013 [US3] Extend `frontend/tests/venues.test.js` to verify grouping venues by shared coordinates retains each venue ID, its own outcome list, and its own group-code list without combining venue data.

### Implementation for User Story 3

- [X] T014 [US3] Update the shared-location popup in `frontend/src/views/venues.js` to show each stadium's own group codes and readable home outcome counts, keep a separate selection action per venue, and preserve the existing zoom-to-venue and match-history behavior (depends on T007, T008, and T013).

**Checkpoint**: Co-located stadiums remain individually selectable and their outcome, group, and match data remain distinct.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Update user-facing documentation and validate the integrated feature.

- [X] T015 [P] Update `README.md` to document the normal venue map, segmented home-outcome rings, group-code center labels, browseable/searchable country picker, and approximate location limits; remove obsolete country-rank and geoBoundaries map descriptions (depends on T009 and T012).
- [X] T016 Run `npm test`, `npm run build`, and `npm run test:performance`, then complete the browser and API checks in `specs/004-venue-outcome-map/quickstart.md`; fix regressions without adding a database migration or unrelated photo-album functionality (depends on T014 and T015).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: T001 verifies the existing runtime and test setup.
- **Foundational (Phase 2)**: T002 depends on setup and confirms that the current SQLite schema already supports the feature.
- **User Story 1 (Phase 3)**: Depends on the foundation; it implements the API group codes and the normal map with outcome points.
- **User Story 2 (Phase 4)**: Depends on the foundation but not on User Story 1; the existing rankings response already supports the country-to-group selection.
- **User Story 3 (Phase 5)**: Depends on User Story 1's outcome marker model because it preserves and exposes per-venue marker details at shared coordinates.
- **Polish (Phase 6)**: Depends on all three stories; it updates the README and runs the full validation.

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2. Backend response and frontend marker-model implementation can proceed in parallel after their tests.
- **US2 (P1)**: Can start after Phase 2 and can proceed in parallel with US1 because it changes the country picker and country suggestion helper, not the venue API or marker styling.
- **US3 (P2)**: Depends on US1's marker view model and map rendering. It does not depend on US2.

### Parallel Opportunities

- T003, T004, and T010 use separate test files and can be authored in parallel after T002.
- After the relevant tests are in place, T005 and T006 edit separate backend/frontend utility files and can proceed in parallel.
- US2's T011–T012 can proceed independently from US1's venue API and map-rendering tasks once T010 passes.
- T015 can be prepared while T014 is implemented because README and map popup changes are in separate files; final validation T016 waits for both.
- Do not parallelize tasks that edit the same file, especially `frontend/src/views/venues.js`, `frontend/src/styles/main.css`, or `frontend/tests/venues.test.js`.

### Parallel Example: User Story 1

```text
Task: T003 API tests in backend/tests/integration/venues.test.js
Task: T004 marker-view-model tests in frontend/tests/venues.test.js
Task: T010 empty-query country-list test in frontend/tests/standings.test.js

After T003 and T004 pass:
Task: T005 groupCodes in backend/src/services/venueService.js
Task: T006 venue marker view model in frontend/src/utils/venues.js
```

## Implementation Strategy

### MVP First

1. Complete setup and schema compatibility checks (T001–T002).
2. Complete User Story 1 (T003–T009) to restore the normal venue map and display match outcomes and group codes.
3. Validate marker counts/colors and group labels against the API and completed match data.
4. Add User Story 2 for list-first country selection and retain search.

### Incremental Delivery

1. Deliver US1 as the outcome-aware venue map.
2. Deliver US2 so country selection supports both list browsing and typing without changing the map's result semantics.
3. Deliver US3 to verify shared-coordinate stadiums remain separate and fully inspectable.
4. Update the README and run automated, performance, API, and browser validation.

## Notes

- Every task uses the required `- [ ] T### [P?] [US#?] description with file path` format.
- `groupCodes` are derived from finished matches with a known group identity, even when the score is missing; outcome segments require both scores.
- Outcome colors always represent the home team's result and are independent of the currently selected country.
- No SQLite schema creation, migration, photo import, EXIF extraction, thumbnails, or album grouping are included because they are outside this feature's specified scope.
