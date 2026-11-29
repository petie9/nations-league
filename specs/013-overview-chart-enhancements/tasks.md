---
description: "Implementation tasks for Overview chart enhancements"
---

# Tasks: Overview Chart Enhancements

**Input**: Design documents from `specs/013-overview-chart-enhancements/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, and `quickstart.md`

**Organization**: Tasks are grouped by the three independently testable user stories in `spec.md`. Tests are included because the specification requires independent testing and the project constitution requires tests for core behavior.

**Scope note**: The repository and approved feature specification concern Nations League charts. The pasted photo-album requirements (image importing, EXIF extraction, thumbnails, album grouping, and photo viewer) do not apply to this feature and are intentionally excluded. The Overview changes reuse the existing database schema; no new schema or migration is needed.

## Phase 1: Setup

**Purpose**: Verify the existing project foundation and avoid unnecessary infrastructure changes.

- [X] T001 Confirm the Node/npm scripts and existing match columns (`kickoff_date`, `status`, `home_score`, `away_score`) in `package.json` and `backend/src/db/migrations/001-initial-schema.sql`; retain the existing stack and do not add a dependency or migration.

## Phase 2: Foundational

**Purpose**: Shared prerequisites that block the user stories.

No new foundational code is required. The existing `/api/v1/overview` route, shared filter validation, SQLite schema, and Node/Playwright test infrastructure are sufficient. T001 confirms those prerequisites before story work begins.

## Phase 3: User Story 1 - Read more country identifiers in the team-goal chart (Priority: P1)

**Goal**: Show country codes and goal counts in more Voronoi cells when the text fits, without overlap or clipping.

**Independent Test**: At the same desktop viewport and with the same team-goal data, compare visible labels with the current 1.2%-of-chart-area cutoff. Confirm there are more visible labels, every label fits within its own cell, resize recalculates visibility, and every cell still exposes team identity and goal total accessibly.

### Tests for User Story 1

- [X] T002 [P] [US1] Add polygon-label fit unit cases to `frontend/tests/team-goal-visualizations.test.js`, covering a label fully inside a convex cell and labels whose bounds cross a cell edge.
- [X] T003 [P] [US1] Add a browser test in `frontend/tests/performance/teamGoalLabelsBrowser.mjs` that compares rendered label count with the existing 1.2% area-cutoff baseline at the same viewport, checks label containment, and verifies recalculation after resize.

### Implementation for User Story 1

- [X] T004 [US1] Replace the fixed area cutoff with measured text-bound containment and resize-aware rendering in `frontend/src/components/teamGoalsVoronoi.js`; keep labels as country code plus goal count and preserve each cell's accessible team/goal details.

**Checkpoint**: Run the US1 unit and browser tests; confirm the visible-label count exceeds the old cutoff without a label extending outside its cell.

## Phase 4: User Story 2 - Read home and away result counts on their charts (Priority: P1)

**Goal**: Remove the separate home/away results table and show each role's completed-match total and all result counts next to its doughnut chart.

**Independent Test**: Select a team with home and away matches. Verify the table is absent, both charts communicate the completed total and Wins, Draws, Losses, and Unknown counts, and zero categories remain explicit.

### Tests for User Story 2

- [X] T005 [P] [US2] Add model tests to `frontend/tests/team-comparison.test.js` asserting that each role retains its completed-match total and explicitly represents zero Wins, Draws, Losses, and Unknown counts.
- [X] T006 [P] [US2] Add a browser test in `frontend/tests/performance/teamComparisonResultsBrowser.mjs` that selects teams with zero and nonzero outcomes, verifies both chart summaries and chart keys, and asserts that no “Home and away completed match results” table is rendered.

### Implementation for User Story 2

- [X] T007 [US2] Update `frontend/src/utils/teamComparison.js` so each role model exposes `matchesPlayed` and all four result counts, including Unknown when its value is zero.
- [X] T008 [US2] Remove `renderResultsTable`, its table host, and table-dependent chart descriptions from `frontend/src/views/team-comparison.js`; render each role's completed total and all four labeled counts beside its chart, with compact responsive styling in `frontend/src/styles/main.css`, and update existing browser assertions in `frontend/tests/performance/overviewVisualBrowser.mjs` and `frontend/tests/performance/combinedAnalyticsBrowser.mjs`.

**Checkpoint**: Run the US2 unit and browser tests; confirm zero counts remain visible and the removed table has no replacement table.

## Phase 5: User Story 3 - Explore daily goals in a calendar heatmap (Priority: P1)

**Goal**: Add a responsive Overview calendar that sums all teams' goals per date and updates with the active Overview filters.

**Independent Test**: Compare every displayed date against an independent sum of eligible matches in the active filter scope. Confirm every date in the visible inclusive range appears once, missing dates have zero, zero remains understandable without color, and keyboard/pointer users can read the exact date and total.

### Tests and API Contract for User Story 3

- [X] T009 [P] [US3] Extend the `/api/v1/overview` response schema in `specs/001-nations-league-analytics/contracts/openapi.yaml` with nullable `calendarRange` ISO date bounds and sorted `goalsByDate` rows whose `date` is an ISO date string and whose `goals` is a non-negative integer.
- [X] T010 [P] [US3] Add `getOverview` unit tests in `backend/tests/unit/overviewService.test.js` for daily sums, multiple matches on one date, valid 0-0 matches, archive/date-filter range bounds, and exclusion of upcoming, incomplete-score, and undated records.
- [X] T011 [P] [US3] Add `/api/v1/overview` integration tests in `backend/tests/integration/overview.test.js` asserting response shape, ascending date order, existing filter behavior, and exclusion of ineligible matches.
- [X] T012 [P] [US3] Add calendar view-model tests in `frontend/tests/overview.test.js` for inclusive date generation, zero-filled dates, all-team combined totals, and the empty state when no eligible dated totals exist.
- [X] T013 [P] [US3] Add a browser test in `frontend/tests/performance/calendarHeatmapBrowser.mjs` for exact date/goal details on pointer and keyboard focus, filter refresh and stale-state clearing, API errors, and mobile page overflow.

### Implementation for User Story 3

- [X] T014 [P] [US3] Add filtered daily goal aggregation and `calendarRange` calculation to `backend/src/services/overviewService.js`; only `FINISHED` rows with both scores present and a date contribute, and no database migration is introduced.
- [X] T015 [P] [US3] Extend `createOverviewViewModel` in `frontend/src/utils/overview.js` to build one day per inclusive range using UTC date progression, fill absent API dates with zero, and retain the no-eligible-data state.
- [X] T016 [US3] Create `frontend/src/components/goalsCalendarHeatmap.js` with a seven-column semantic calendar, exact per-day labels, visible ordered color legend, keyboard/pointer details, and a focus indicator.
- [X] T017 [US3] Integrate the calendar component into `frontend/src/views/overview.js`; clear prior values during loading, on empty data, and on errors, and ensure the existing Overview filter request version prevents stale responses from replacing current results.
- [X] T018 [US3] Add responsive calendar layout, zero-value styling, legend, focus, and narrow-screen rules in `frontend/src/styles/main.css` without introducing page-level horizontal overflow.

**Checkpoint**: Run the US3 unit, API integration, and browser tests; independently verify daily sums and that filters, empty results, and errors do not leave stale values.

## Phase 6: Polish and Cross-Cutting Validation

**Purpose**: Register the focused browser tests, document the resulting behavior, and validate the full feature.

- [X] T019 Add the three new browser test files to the `test:performance` script in `package.json`, preserving the existing test commands.
- [X] T020 Document the Overview calendar and chart behavior and the relevant test commands in `README.md`.
- [X] T021 Run `npm test`, `npm run build`, and `npm run test:performance` as defined in `package.json`; fix regressions in the touched implementation and test files.

## Dependencies and Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: T001 verifies the existing runtime, test infrastructure, and database fields.
- **Foundational (Phase 2)**: No additional code task; existing shared infrastructure is sufficient.
- **User Stories (Phases 3-5)**: Each can begin after T001. The stories are independent at the behavior/API level and can be implemented in parallel by separate contributors.
- **Polish (Phase 6)**: Depends on all three user stories; it registers their browser tests, updates documentation, and runs full validation.

### User Story Dependencies

- **US1 (P1)**: No dependency on another user story.
- **US2 (P1)**: No dependency on another user story.
- **US3 (P1)**: Uses the existing Overview filters and API route; does not depend on US1 or US2.

### Within Each User Story

- Write and run the focused tests before implementation; verify the new behavior fails before implementation and passes afterward.
- US1: polygon-fit unit/browser tests precede Voronoi rendering changes.
- US2: result-model and browser tests precede model/view changes.
- US3: contract and API/frontend tests precede service and frontend implementation. The backend aggregate and frontend view-model tasks can proceed in parallel after the contract is agreed; component and view integration follow the view model.
- Run each story's focused tests at its checkpoint before proceeding to cross-cutting validation.

## Parallel Execution Examples

### User Story 1

```text
T002 frontend/tests/team-goal-visualizations.test.js
T003 frontend/tests/performance/teamGoalLabelsBrowser.mjs
```

### User Story 2

```text
T005 frontend/tests/team-comparison.test.js
T006 frontend/tests/performance/teamComparisonResultsBrowser.mjs
```

### User Story 3

```text
T009 specs/001-nations-league-analytics/contracts/openapi.yaml
T010 backend/tests/unit/overviewService.test.js
T011 backend/tests/integration/overview.test.js
T012 frontend/tests/overview.test.js
T013 frontend/tests/performance/calendarHeatmapBrowser.mjs
```

After T009 defines the response contract and the tests are in place, T014 (`overviewService.js`) and T015 (`overview.js` utility) can be implemented in parallel. T016-T018 then integrate the calendar UI.

## Implementation Strategy

### MVP First

Start with **User Story 1**: add the label-fit tests and improve cell labels. Validate it independently at a fixed desktop viewport and after resize. Then deliver US2 and US3 as separate increments; all three are P1 in the specification.

### Incremental Delivery

1. Complete T001.
2. Complete US1 and validate its independent label criteria.
3. Complete US2 and validate chart counts/table removal independently.
4. Complete US3 and validate the API and calendar independently.
5. Complete T019-T021 for documentation and full validation.

### Task Format Validation

All implementation tasks use unchecked checkboxes, sequential IDs, explicit file paths, and a story label for story-phase tasks. `[P]` appears only on separate-file tasks that can proceed without incomplete prerequisites. No photo-album, EXIF, thumbnail, or image-database tasks are included because they are outside the approved feature specification.
