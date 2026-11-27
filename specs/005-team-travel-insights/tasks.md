---
description: "Implementation tasks for team travel and tournament insights"
---

# Tasks: Team travel and tournament insights

**Input**: Design documents from `specs/005-team-travel-insights/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/analytics.md](./contracts/analytics.md)

**Tests**: The specification requires independent verification and measurable reference cases; focused tests also satisfy the project constitution.

**Organization**: Tasks are grouped by independently verifiable user story. `[P]` indicates distinct files and no dependency on another unfinished task in the same parallel group.

## Phase 1: Setup

**Purpose**: Verify the existing project environment; no new dependencies or project scaffolding are planned.

- [X] T001 Verify Node 24, existing dependencies, and available scripts in `package.json`; install dependencies only if they are missing.

## Phase 2: Foundational

**Purpose**: Confirm shared source and filter invariants before implementing stories; existing schema and routing require no migration.

- [X] T002 Verify the existing team, match and venue fields and the filter/error conventions in `backend/src/db/migrations/001-initial-schema.sql`, `backend/src/db/repositories/matchFilters.js`, and `backend/src/api/routes/index.js` against `specs/005-team-travel-insights/data-model.md` and `specs/005-team-travel-insights/contracts/analytics.md`.

**Checkpoint**: Existing environment and integration points are understood; US1, US2 and US3 can begin independently.

## Phase 3: User Story 1 - Explore a team's estimated travel (P1, MVP)

**Goal**: Show an unfiltered team journey with an ordered, distance-proportional visualization and accessible details.

**Independent Test**: Select teams with at least three completed matches and compare every leg and total with independently computed spherical distances; also verify missing coordinates, ambiguous order, zero-distance legs and the text alternative.

### Tests for User Story 1

- [X] T003 [P] [US1] Add focused distance and ordering reference tests in `backend/tests/unit/teamTravelService.test.js` for at least five teams, rounding after summing, shared coordinates, missing venues, UTC/date ordering conflicts, date-only ambiguity, and equal timestamps.
- [X] T004 [P] [US1] Add endpoint contract tests in `backend/tests/integration/teamTravel.test.js` for full unpaginated journeys, unknown team, invalid ID/query, unavailable database, zero/partial/unavailable totals and upcoming-match exclusion.
- [X] T005 [P] [US1] Add travel presentation model tests in `frontend/tests/team-travel.test.js` covering ordered labels, zero, unknown, incomplete, unorderable and empty states and readable accessible values.

### Implementation for User Story 1

- [X] T006 [US1] Add an unpaginated team completed-match query with a left venue join in `backend/src/db/repositories/teamTravelRepository.js`; preserve “optional `kickoff_time`”, “optional venue ID”, and “optional paired coordinates” rather than excluding missing rows.
- [X] T007 [US1] Implement ordering, blocks, legs, haversine and totals in `backend/src/services/teamTravelService.js`; enforce “latitude is in [-90, 90], longitude in [-180, 180], and precision is `approximate_city`”, “status = FINISHED”, completeness `complete`, `partial`, or `unavailable`, null unknown distances, and sum unrounded values before one-decimal rounding.
- [X] T008 [US1] Expose `GET /teams/:teamId/travel` with strict no-query validation and existing error conventions in `backend/src/api/routes/index.js`, following `specs/005-team-travel-insights/contracts/analytics.md`.
- [X] T009 [US1] Add the typed-by-contract request wrapper for the all-completed-match travel endpoint in `frontend/src/api/teams.js`.
- [X] T010 [US1] Create a journey visualization model in `frontend/src/utils/teamTravel.js` that preserves ordered and unordered blocks, unknown reasons, partial totals and per-match dates.
- [X] T011 [US1] Add an ordered distance-proportional journey timeline, visible approximation/scope labels and keyboard-accessible detail table in `frontend/src/components/teamTravel.js`; distinguish zero-distance and unavailable legs without relying on color.
- [X] T012 [US1] Integrate the travel component with the existing team selector in `frontend/src/views/team-comparison.js`; keep team-result filters separate, show loading/error states, reject stale responses after team changes, and clean up the component.
- [X] T013 [US1] Style the responsive journey timeline and readable table in `frontend/src/styles/main.css`, including unordered blocks and zero-distance markers.

**Checkpoint**: The existing Teams view can independently demonstrate US1 before consolidation.

## Phase 4: User Story 2 - Understand completed match results in context (P2)

**Goal**: Replace the three aggregate bars with matchday/outcome trends, overall counts and accessible values.

**Independent Test**: Apply league, group, matchday and date filters; compare each matchday category and overall total with completed source matches, including unknown and empty cases.

### Tests for User Story 2

- [X] T014 [P] [US2] Extend unit coverage in `backend/tests/unit/overviewService.test.js` for per-matchday and aggregate outcomes, “`matchday` is positive integer or null for unknown”, nullable results, filters and upcoming exclusion.
- [X] T015 [P] [US2] Extend the Overview API contract tests in `backend/tests/integration/overview.test.js` for additive `resultsByMatchday`, existing totals, filters, empty results and unknown matchday/result.
- [X] T016 [P] [US2] Extend presentation model tests in `frontend/tests/overview.test.js` for multi-series matchday values, totals, null buckets and accessible empty states.

### Implementation for User Story 2

- [X] T017 [US2] Add filtered completed-result matchday aggregation to `backend/src/services/overviewService.js`; preserve existing fields and enforce “nonnegative integer `homeWins`, `draws`, `awayWins`, and `unknownResults`” and “numbered matchdays ascending, followed by the unknown bucket”.
- [X] T018 [US2] Build the matchday outcome chart and text/table model in `frontend/src/utils/overview.js`, keeping total outcome counts and unknown-result information consistent with the API.
- [X] T019 [US2] Replace the aggregate bar chart in `frontend/src/views/overview.js` with the matchday multi-series line chart, overall outcome counts and accessible table; preserve filters, loading, empty and error behavior.

**Checkpoint**: US2 works on its own with the original navigation and applies all existing Overview filters.

## Phase 5: User Story 3 - Navigate the venue map without accidental page scrolling (P2)

**Goal**: Wheel and trackpad gestures over the map zoom without moving the surrounding page.

**Independent Test**: Issue 20 wheel gestures over the map, including both zoom limits; the page stays stationary, while scrolling outside the map still works.

### Tests for User Story 3

- [X] T020 [P] [US3] Add a real-browser map-wheel regression in `frontend/tests/performance/venueWheelBrowser.mjs` covering map descendants, 20 gestures, both zoom limits, outside-page scrolling, map controls, selection and listener cleanup.

### Implementation for User Story 3

- [X] T021 [US3] Add and clean up a non-passive capture-phase wheel default-prevention handler scoped to the map host in `frontend/src/views/venues.js`, without stopping Leaflet propagation or affecting outside scrolling, keyboard controls, touch or tile-failure behavior.

**Checkpoint**: US3 is demonstrable independently of either analytics story.

## Phase 6: User Story 4 - Find overview and team analysis together (P3)

**Goal**: Consolidate Overview and Teams without losing selection, charts, independent filter semantics or existing navigation behavior.

**Independent Test**: Open the combined area, select another team and apply each filter independently; verify tournament totals, results, travel and home/away comparisons remain available and correct.

### Tests for User Story 4

- [X] T022 [P] [US4] Add browser navigation and filter-isolation coverage in `frontend/tests/performance/combinedAnalyticsBrowser.mjs`, including selection changes, stale-response protection, chart cleanup, accessibility and navigation to other views.
- [X] T023 [P] [US4] Update expected navigation and filter selectors in `frontend/tests/performance/dashboardBrowserPerformance.mjs` to preserve the existing 3-second render and 1-second filter checks for the consolidated area.

### Implementation for User Story 4

- [X] T024 [US4] Refactor `frontend/src/views/team-comparison.js` into a composable team panel while retaining its team selector, home/away filters, travel integration, status and cleanup.
- [X] T025 [US4] Mount the reusable team panel inside `frontend/src/views/overview.js` with separately labeled tournament and team filters and preserve independent state and lifecycle.
- [X] T026 [US4] Consolidate navigation in `frontend/src/main.js` into one Overview/Teams entry while preserving Venues and Player Comparison, mobile navigation, focus and view cleanup.

**Checkpoint**: All four stories work together; the old standalone Teams entry is removed without losing its features.

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T027 [P] Update current navigation, journey estimation/limitations, result breakdown and map interaction documentation in `README.md`.
- [X] T028 [P] Update the published API description for the additive travel endpoint and matchday breakdown in `specs/001-nations-league-analytics/contracts/openapi.yaml`, consistent with `specs/005-team-travel-insights/contracts/analytics.md`.
- [X] T029 Run focused tests, `npm test`, `npm run build`, `npm run test:performance`, and the explicit browser checks from `specs/005-team-travel-insights/quickstart.md`; resolve regressions and report any unavailable browser or usability verification.
- [ ] T030 Perform and record the 90%-within-two-minutes usability check and the independent five-team distance cross-check described in `specs/005-team-travel-insights/quickstart.md`; do not claim a target passed without evidence.

  The independent five-team distance cross-check passes in `backend/tests/unit/teamTravelService.test.js`. The participant-based usability check remains pending because no participants were available during implementation.

## Dependencies & Execution Order

### Phase Dependencies

- Setup T001 → foundational T002.
- After T002, US1, US2 and US3 may proceed independently; each story's tests precede its implementation.
- US4 integrates US1 and US2, so T024–T026 follow their relevant checkpoints. US3 does not block US4.
- Polish follows all four stories. Documentation tasks T027 and T028 touch separate files and can run in parallel once behavior and contracts are stable.

### Within Each User Story

- **US1**: T003–T005 can be authored in parallel; T006 → T007 → T008 → T009 → T010 → T011 → T012 → T013. Tests and implementation meet at the US1 checkpoint.
- **US2**: T014–T016 can be authored in parallel; T017 → T018 → T019.
- **US3**: T020 precedes T021.
- **US4**: T022 and T023 can be authored in parallel; T024 → T025 → T026 after US1 and US2.
- When work across stories targets the same file, serialize those edits: notably T012 before T024 in `frontend/src/views/team-comparison.js`, and T019 before T025 in `frontend/src/views/overview.js`.

### Parallel Examples

- **US1**: T003, T004 and T005 independently cover service, API and view-model behavior in different test files.
- **US2**: T014, T015 and T016 independently cover aggregation, API and frontend model.
- **US3**: T020 can be authored while US1 or US2 tests are being written; T021 follows its test.
- **US4**: T022 and T023 can be authored independently after the combined navigation contract is understood; integration work follows US1 and US2.

## Implementation Strategy

1. Complete setup and foundational checks.
2. Deliver US1 in the existing Teams view, then validate it independently as the MVP.
3. Deliver US2 and US3 independently; integrate the combined experience in US4.
4. Update documentation and API contract, run the focused and broader checks, and record usability evidence.

## Notes

- Each task includes its file path and story mapping; do not mutate source archives or generated persistent data in fixture tests.
- No new dependency or database migration is planned. Any deviation requires reevaluating the constitution check.

## Phase 8: Convergence

- [X] T031 Fix wheel and trackpad zoom over venue marker descendants in `frontend/src/views/venues.js` without scrolling the page, and add real-browser coverage over markers in `frontend/tests/performance/venueWheelBrowser.mjs` per FR-011, US3/AC1 and T020 (partial).
- [X] T032 Ensure navigation immediately invalidates pending Overview/team loads and destroys charts even before initial requests settle in `frontend/src/main.js`, `frontend/src/views/overview.js`, and `frontend/src/views/team-comparison.js`; add a delayed-response navigation regression in `frontend/tests/performance/combinedAnalyticsBrowser.mjs` per plan: chart lifecycle and T022 (partial).
- [ ] T033 Conduct and record the outstanding participant usability check, including the participant count and whether at least 90% complete all specified tasks within two minutes, in `specs/005-team-travel-insights/quickstart.md` per T030 and SC-004 (missing).
