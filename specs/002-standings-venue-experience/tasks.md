# Tasks: Standings and Venue Exploration

**Input**: Design documents from `specs/002-standings-venue-experience/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/api-changes.md`

**Tests**: Focused unit and API integration tests are included, consistent with the project constitution and the requested validation coverage. Write each test before its implementation and confirm it fails for the missing behavior.

**Organization**: Tasks are grouped by the three user stories in `spec.md`. The project already has its Vite, Express, SQLite, Leaflet, npm, and Node test setup.

## Database and Scope Decisions

- No database schema creation or migration is needed. The existing `teams`, `standings`, `matches`, and `venues` tables contain the required records and relationships.
- Image importing, EXIF extraction, thumbnails, album grouping, an album grid, and a photo viewer are outside this feature's approved scope and must not be added.

## Phase 1: Setup

**Purpose**: Confirm existing project infrastructure before feature work.

The application structure, dependencies, test runner, and build scripts already exist. No setup or dependency changes are required.

---

## Phase 2: Foundational

**Purpose**: Prepare reusable test data for independently verifiable venue behaviors.

- [X] T001 Extend `writeArchiveFixture` with optional distinct stadiums sharing a city and valid finished matches covering home win, draw, away win, and scheduled status in `backend/tests/helpers/archiveFixture.js`; keep existing fixture defaults unchanged.

**Checkpoint**: Existing tests still use the unchanged default fixture; feature tests can opt into the additional venues and match cases.

---

## Phase 3: User Story 1 - Find standings by group (Priority: P1) 🎯 MVP

**Goal**: Find a group's reconstructed standings using its identifier alone and remove the archived final standings table.

**Independent Test**: Search for `A1` and `B2` without choosing a league; confirm the correct standings and league context are shown, an unmatched group gives a recoverable no-results state, and the "Final standings in the archive" table is absent.

### Tests for User Story 1

- [X] T002 [P] [US1] Add API integration tests for group-code and canonical-label queries, group-only reconstructed history, unmatched groups, and existing league-plus-group compatibility in `backend/tests/integration/overview.test.js` and `backend/tests/integration/standingsHistory.test.js`.
- [X] T003 [P] [US1] Add unit tests for group identifier matching (`A1` and `Group A1`) and unmatched input in `frontend/tests/standings.test.js`.

### Implementation for User Story 1

- [X] T004 [US1] Resolve a short group code or canonical group label to exactly one available group in `backend/src/services/overviewService.js` and `backend/src/services/standingsHistoryService.js`; support history requests without `league` in `backend/src/api/routes/index.js`, retain combined league/group requests, and report ambiguous resolution explicitly.
- [X] T005 [US1] Replace the league-plus-group filter with a searchable group-only control, show the resolved league context, handle unmatched input, and remove the "Final standings in the archive" panel and table from `frontend/src/views/standings.js`; keep matching behavior testable in `frontend/src/utils/standings.js`.

**Checkpoint**: The group-only standings flow is independently testable; existing league-plus-group API callers still work.

---

## Phase 4: User Story 2 - Explore individual stadiums and match outcomes on the map (Priority: P1)

**Goal**: Zoom the map, select each stadium at a shared map location, and see an accurate segmented outline of its completed home-side results.

**Independent Test**: At a shared approximate location, select every listed stadium and verify its own match history. For each stadium, compare one outline segment per completed match with green home wins, red home losses, neutral draws, and no segment for scheduled or score-incomplete matches.

### Tests for User Story 2

- [X] T006 [P] [US2] Add API integration tests that assert each venue returns one outcome per completed match with known scores, excludes scheduled matches, and returns outcomes from the home side's perspective in `backend/tests/integration/venues.test.js`; insert a FINISHED row with a null score directly into the test database to verify score-incomplete matches add no outcome.
- [X] T007 [P] [US2] Add unit tests for shared-coordinate grouping, distinct selectable venue identities, and one green/red/neutral ring segment per home outcome in `frontend/tests/venues.test.js`.

### Implementation for User Story 2

- [X] T008 [US2] Extend `listVenues` to return ordered `homeMatchOutcomes` with values `HOME_WIN`, `DRAW`, or `AWAY_WIN` for completed matches with both scores present in `backend/src/services/venueService.js`; do not include scheduled or score-incomplete matches.
- [X] T009 [P] [US2] Extend venue view models to group valid markers by shared coordinates and provide one ring segment per `homeMatchOutcomes` entry, preserving each distinct `venueId`, in `frontend/src/utils/venues.js`.
- [X] T010 [US2] Enable map zoom including scroll-wheel zoom, and replace ambiguous overlapping-marker selection with a shared-location popup listing each stadium and an action that opens only its match history in `frontend/src/views/venues.js`.
- [X] T011 [US2] Add accessible outcome colors/legend and styles for segmented rings and shared-location stadium choices in `frontend/src/styles/main.css`.

**Checkpoint**: Map zoom works; colocated venues remain individually selectable; outcome colors and segments match the API data.

---

## Phase 5: User Story 3 - Highlight venues for a selected national team (Priority: P2)

**Goal**: Select a national team by country name with its flag and highlight every mapped venue where it played a completed match.

**Independent Test**: Select a country by name, verify its flag is shown, and compare highlighted stadiums against all completed matches involving that team as either home or away. Clear the selection and confirm the normal map returns.

### Tests for User Story 3

- [X] T012 [P] [US3] Add integration tests that `/teams` returns `countryCode` (nullable when unavailable) and that venue participation includes both teams from completed matches but excludes scheduled matches in `backend/tests/integration/teamHomeAway.test.js` and `backend/tests/integration/venues.test.js`.
- [X] T013 [P] [US3] Add unit tests for known and unknown team-code flag mappings and team-based venue highlighting in `frontend/tests/teamFlags.test.js` and `frontend/tests/venues.test.js`; an unknown code must not receive a guessed flag.

### Implementation for User Story 3

- [X] T014 [P] [US3] Include each team's `countryCode` in the existing `/teams` response and add distinct `participatingTeamIds` for completed matches, including home and away teams, to `/venues` in `backend/src/services/teamHomeAwayService.js` and `backend/src/services/venueService.js`.
- [X] T015 [P] [US3] Add a local flag lookup for every team code in the active archive in `frontend/src/utils/teamFlags.js`; return no flag for an unknown code rather than fabricating one.
- [X] T016 [US3] Add a country-name selector with the mapped flag beside each option, highlight venues whose `participatingTeamIds` include the selected `teamId`, and provide a clear-selection action in `frontend/src/views/venues.js`.
- [X] T017 [US3] Style the country selector, flag labels, and selected-team map highlighting in `frontend/src/styles/main.css`.

**Checkpoint**: The selector identifies a team by country name and flag; only venues with a completed match involving that team are highlighted.

---

## Phase 6: Polish and Cross-Cutting Validation

**Purpose**: Document user-visible changes and validate the full feature against the contract and quickstart.

- [X] T018 [P] Document group-only standings lookup, map zoom, shared-location venue selection, outcome colors, and national-team highlighting in `README.md`.
- [X] T019 Run the focused tests and end-to-end checks in `specs/002-standings-venue-experience/quickstart.md`, then run `npm test` and `npm run build` using the scripts in `package.json`; resolve any feature-caused failures.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Existing project setup is already complete; no setup task blocks feature work.
- **Foundational (Phase 2)**: T001 prepares optional fixture coverage used by venue API tests.
- **User Stories (Phases 3-5)**: US1 and US2 can be developed independently after setup. US3 uses the venue data/view introduced or extended for US2 and should follow the shared map work to avoid conflicting edits to `frontend/src/views/venues.js`.
- **Polish (Phase 6)**: T018 and T019 follow the story implementation; README work and validation can proceed in parallel after the feature behavior is complete.

### User Story Dependencies

- **US1 (P1)**: Independent of other user stories; it only changes group lookup and the Standings view.
- **US2 (P1)**: Independent of US1; it changes venue aggregation and map interactions.
- **US3 (P2)**: Depends on the venue participation data and map selection behavior, but can be validated independently against completed matches.

### Task Dependencies

- T001 → T006
- T002 → T004 → T005
- T003 → T005
- T006 → T008
- T007 → T009 → T010 → T011
- T008 and T009 → T010
- T012 → T014
- T013 → T015
- T014, T015, and T010 → T016 → T017
- T005, T011, T017 → T018 and T019

### Parallel Opportunities

- **US1 tests**: T002 and T003 use separate backend/frontend test files and can be written in parallel.
- **US2 tests**: T006 and T007 can run in parallel after T001.
- **US2 implementation**: T008 and T009 can proceed in parallel after their corresponding tests; they modify separate backend/frontend files.
- **US3 tests**: T012 and T013 can run in parallel.
- **US3 implementation**: T014 and T015 can proceed in parallel after their tests.
- **Polish**: T018 and T019 touch documentation and validation workflows respectively and can run in parallel after implementation.

### Parallel Example: User Story 2

```text
After T001:
Task: T006 - Add venue outcome API integration tests in backend/tests/integration/venues.test.js
Task: T007 - Add venue view-model tests in frontend/tests/venues.test.js

After both tests are ready:
Task: T008 - Implement venue outcome aggregation in backend/src/services/venueService.js
Task: T009 - Implement coordinate grouping and outcome rings in frontend/src/utils/venues.js
```

---

## Implementation Strategy

### MVP First

1. Complete T001, then User Story 1 (T002-T005).
2. Validate that group-only lookup works and the archive table is removed.
3. Continue with User Story 2 (T006-T011), then User Story 3 (T012-T017).

### Incremental Delivery

1. Deliver US1 as the first independently testable increment.
2. Add US2 without changing group lookup behavior.
3. Add US3 by extending the team/venue metadata and map controls.
4. Finish with docs and full quickstart, test-suite, and build validation.

## Notes

- [P] means tasks have no incomplete task dependency and can work on different files in parallel.
- [US1], [US2], and [US3] map to the stories in `spec.md`.
- No tasks create database schema or image/album functionality because those changes are outside the approved specification and the existing schema already supports this feature.
- Preserve existing behavior unless a task explicitly changes it; in particular, existing requests that specify both league and group must remain valid.
