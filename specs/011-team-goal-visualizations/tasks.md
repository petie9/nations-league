---
description: "Implementation tasks for team-level goal visualizations"
---

# Tasks: Team Goal Visualizations

**Input**: Design documents in `specs/011-team-goal-visualizations/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, and
`contracts/`

**Tests**: Included because the specification defines independent test
scenarios and the project constitution requires unit and feature-level
coverage.

**Scope note**: These tasks implement feature 011, not the unrelated photo
album example included in the command input. The existing SQLite match, team,
and score tables already provide the required data; this feature creates no
new persisted entities and needs no schema migration. Image importing, EXIF
extraction, thumbnails, and date-grouped photo albums are out of scope.

**Task format**: `- [ ] T### [P?] [US#?] Description with exact file path`

## Phase 1: Setup

**Purpose**: Add only the chart dependencies needed by the approved plan.

- [X] T001 Add exact dependencies `d3-voronoi-map@2.1.1` and `d3-shape@2.1.0` to `package.json` and update `package-lock.json` with `npm install --save-exact d3-voronoi-map@2.1.1 d3-shape@2.1.0`.

## Phase 2: Foundational

**Purpose**: Confirm shared prerequisites before user-story implementation.

The existing Overview API, SQLite schema, filter normalization, error
handling, Node test runner, and Playwright setup already provide the shared
foundation. No additional blocking code or database/schema task is required.

## Phase 3: User Story 1 - Compare goals between teams (Priority: P1)

**Goal**: Show one weighted Voronoi cell per scoring country, with zero-goal
participants available in an exact, accessible data table and no league
regions.

**Independent Test**: With selected completed matches having both scores,
verify each positive-goal country occurs exactly once, cell area follows its
goal weight within the configured layout convergence tolerance, zero-goal
participants appear only in the accessible totals table, no league cell is
present, and Overview filters refresh both chart and table.

### Tests for User Story 1

- [X] T002 [P] [US1] Add view-model unit tests in `frontend/tests/team-goal-visualizations.test.js` for team-ID-based totals, positive cell weights, deterministic ordering, zero-goal table rows, and empty input.
- [X] T003 [P] [US1] Extend `frontend/tests/performance/overviewVisualBrowser.mjs` to verify rendered country cells, their goal labels and weighted areas, no league regions, zero-goal table rows, filter refresh, and desktop/mobile overflow.

### Implementation for User Story 1

- [X] T004 [US1] Extend `createOverviewViewModel` in `frontend/src/utils/overview.js` to expose all filtered team totals as deterministically ordered table rows and only positive-goal teams as cells keyed by `teamId`, without using `leagueName` as a grouping key; update required API fields in `frontend/tests/overview.test.js`; depends on T002.
- [X] T005 [US1] Create `frontend/src/components/teamGoalsVoronoi.js` to render one flat `d3-voronoi-map` cell per positive-goal team, seed layout positions deterministically, bound layout iterations, preserve every positive weight, expose exact labels/details, and return cleanup for resize/listener state; depends on T001 and T004.
- [X] T006 [US1] Integrate the Voronoi component and its accessible zero-inclusive data table into `frontend/src/views/overview.js`, using the shared filtered Overview response and clearing stale chart/table content on loading, empty, error, and view cleanup; depends on T003, T004, and T005.
- [X] T007 [US1] Add responsive styling for the team-goal panel, Voronoi SVG, labels, and associated data table in `frontend/src/styles/main.css`; preserve the existing mobile no-overflow behavior and do not add a chart-specific league selector; depends on T006.
- [X] T008 [US1] Run the focused view-model and browser tests in `frontend/tests/team-goal-visualizations.test.js` and `frontend/tests/performance/overviewVisualBrowser.mjs`; verify the independent-test criteria and fix any failures.

**Checkpoint**: The filtered team distribution is independently usable and
its exact values, including zero totals, are available without relying on
color or cell size alone.

## Phase 4: User Story 2 - Follow goals across matchdays (Priority: P1)

**Goal**: Show each participating country as a streamgraph layer over
ascending numbered matchdays, with exact per-country values in an accessible
alternative.

**Independent Test**: For completed matches with both scores, compare every
country/matchday table value with home and away goals from the API; verify
numbered rounds are sorted, missing team/round combinations are zero,
unknown matchdays are excluded from the plotted axis but disclosed, and
filters and empty results clear stale data.

### Tests and contract for User Story 2

- [X] T009 [P] [US2] Extend `backend/tests/unit/overviewService.test.js` to cover per-team/per-matchday home and away goal aggregation, shared filters, incomplete-score exclusion, zero-goal rows, unknown-matchday rows, deterministic ordering, and no matching data.
- [X] T010 [P] [US2] Extend `backend/tests/integration/overview.test.js` to verify the additive `teamGoalsByMatchday` response shape, filter parity with existing Overview fields, null matchday handling, incomplete-score exclusion, ordering, and empty arrays.
- [X] T011 [P] [US2] Extend `frontend/tests/team-goal-visualizations.test.js` to verify ascending numbered matchdays, one series per filtered team, zero-filled absent team/round pairs, exact goals, unknown-day disclosure without an unknown plotted category, and no-numbered-matchdays behavior.
- [X] T012 [P] [US2] Extend `frontend/tests/performance/overviewVisualBrowser.mjs` to verify one streamgraph layer per country, exact accessible country/matchday values, filtered updates, unknown-day exclusion, error/empty cleanup, and mobile rendering.
- [X] T013 [P] [US2] Add the `teamGoalsByMatchday` array and row schema to `specs/001-nations-league-analytics/contracts/openapi.yaml`, requiring `matchday` (positive integer or null), the existing team identity fields, and non-negative integer `goals`.

### Implementation for User Story 2

- [X] T014 [US2] Extend `getOverview` in `backend/src/services/overviewService.js` with a grouped team-and-matchday query over completed matches with both scores present; apply the same filters as `teamGoals`, include null matchdays, and order by matchday then team name and ID; depends on T009, T010, and T013.
- [X] T015 [US2] Extend `createOverviewViewModel` in `frontend/src/utils/overview.js` to derive ascending numbered matchdays, a series for every filtered team, zero-filled team/day combinations, and separately disclosed unknown-day goals from `teamGoalsByMatchday`; depends on T004, T011, and T014.
- [X] T016 [US2] Create `frontend/src/components/teamGoalsStreamgraph.js` using `stackOrderInsideOut` and `stackOffsetWiggle` from `d3-shape`; render stable country layers, numbered axes, explanatory text that band thickness represents goals, exact focus/pointer details, and an associated data table; depends on T001 and T015.
- [X] T017 [US2] Integrate the streamgraph and its accessible data table in `frontend/src/views/overview.js` from the same filtered response as the Voronoi chart; preserve loading/error/empty handling and remove stale paths and listeners; depends on T006, T014, T015, and T016.
- [X] T018 [US2] Add responsive styles for the streamgraph, axes, team layer details, and country-by-matchday table in `frontend/src/styles/main.css`; maintain existing desktop/mobile layout and avoid horizontal overflow; depends on T007 and T017.
- [X] T019 [US2] Run focused backend service, API integration, frontend view-model, and browser tests in `backend/tests/unit/overviewService.test.js`, `backend/tests/integration/overview.test.js`, `frontend/tests/team-goal-visualizations.test.js`, and `frontend/tests/performance/overviewVisualBrowser.mjs`; verify the independent-test criteria and fix failures.

**Checkpoint**: Both visualizations use the same filtered, fully scored
completed-match population; exact matchday values reconcile to the API.

## Phase 5: User Story 3 - Keep Overview free of Tournament totals (Priority: P1)

**Goal**: Remove the current Tournament totals heading, panel, and metrics
table while retaining both requested goal visualizations.

**Independent Test**: Load Overview at desktop and mobile widths; verify there
is no Tournament totals heading, panel, table, or metric row and that both
team-goal charts remain available.

### Tests for User Story 3

- [X] T020 [US3] Update `frontend/tests/performance/overviewVisualBrowser.mjs` to fail when any Tournament totals heading/panel/metrics table is present and to confirm both team-goal charts remain rendered; remove obsolete Tournament metric-row assertions from `frontend/tests/overview.test.js`.

### Implementation for User Story 3

- [X] T021 [US3] Remove the totals panel, `renderOverviewTable`, and totals-table load/error handling from `frontend/src/views/overview.js`; remove the now-unused `tableRows`/`formatMetric` view-model code from `frontend/src/utils/overview.js` while retaining unrelated API metrics and charts; depends on T020.
- [X] T022 [US3] Run `frontend/tests/overview.test.js` and `frontend/tests/performance/overviewVisualBrowser.mjs`; verify no totals markup or stale totals values remain and both charts still pass the independent-test criteria.

**Checkpoint**: Overview shows the two requested charts with no Tournament
totals section.

## Phase 6: Polish and Cross-Cutting Concerns

**Purpose**: Keep documentation accurate and validate the full application.

- [X] T023 [P] Update `README.md` and `specs/011-team-goal-visualizations/quickstart.md` to describe the two country-level charts, exact accessible data alternatives, unknown-matchday handling, removed Tournament totals panel, and verified setup/test commands.
- [X] T024 [P] Run `npm test`, `npm run test:performance`, and `npm run build` from the repository root; confirm the existing API (<3 seconds), initial dashboard render (<3 seconds), and common-filter (<1 second) performance assertions still pass in `backend/tests/performance/dashboardPerformance.test.js` and `frontend/tests/performance/dashboardBrowserPerformance.mjs`.

## Dependencies and Execution Order

### Phase dependencies

- **Setup (Phase 1)**: T001 installs both chart dependencies.
- **Foundational (Phase 2)**: No additional work; existing database, API,
  filters, and test harness are reused.
- **User Story 1 (Phase 3)**: Depends on T001.
- **User Story 2 (Phase 4)**: Backend tests, API contract, and aggregation can
  begin after T001. Frontend model/component/view tasks depend on the
  corresponding US1 view-model and view integration because they extend the
  same files.
- **User Story 3 (Phase 5)**: Depends on both charts from US1 and US2; its
  browser assertion verifies the charts remain while totals are removed.
- **Polish (Phase 6)**: Depends on all three user stories.

### User-story dependencies

- **US1 (P1)**: Starts after setup; no dependency on another user story.
- **US2 (P1)**: Its backend contract and aggregation are independent of US1;
  its frontend integration follows US1 to avoid conflicts in
  `frontend/src/utils/overview.js`, `frontend/src/views/overview.js`, and
  `frontend/src/styles/main.css`.
- **US3 (P1)**: Follows US1 and US2 because its independent test requires both
  visualizations to remain present.

### Parallel opportunities

- **US1**: T002 and T003 can run together because they edit separate test
  files. After both pass as failing tests, T004 and component work can be
  completed in dependency order.
- **US2**: T009, T010, and T013 can start after T001; T011 and T012 follow
  US1 because they extend its frontend test files. Once available, T009-T013
  can be prepared in parallel. T014 backend service work can run
  independently from frontend work; T015-T018 must follow their declared
  dependencies.
- **US3**: Test T020 precedes implementation T021; do not parallelize edits to
  the same Overview browser test or view files.
- **Polish**: T023 documentation and T024 validation can run in parallel.

## Parallel Examples

### User Story 1

```text
Task: T002 Add unit coverage in frontend/tests/team-goal-visualizations.test.js
Task: T003 Extend browser coverage in frontend/tests/performance/overviewVisualBrowser.mjs
```

### User Story 2

```text
Task: T009 Add overview service tests in backend/tests/unit/overviewService.test.js
Task: T010 Add API tests in backend/tests/integration/overview.test.js
Task: T011 Add view-model tests in frontend/tests/team-goal-visualizations.test.js
Task: T013 Update specs/001-nations-league-analytics/contracts/openapi.yaml
```

### User Story 3

No parallel execution is available: T020 must update the regression test
before T021 changes the Overview view.

## Implementation Strategy

### MVP and incremental delivery

1. Complete T001, then implement and validate US1 as the first independently
   testable increment.
2. Implement and validate US2 to complete the requested visualization pair.
3. Implement US3 to remove the existing Tournament totals panel while
   retaining both charts.
4. Update documentation and run full tests, performance checks, and build.

US1 alone is a useful technical increment, but the complete user-facing
request is not satisfied until US2 and US3 are also done.

## Notes

- `[P]` marks tasks that edit separate files and have no dependency on
  incomplete tasks.
- `[US1]`, `[US2]`, and `[US3]` map to the stories in `spec.md`.
- No database schema, image import, EXIF, thumbnail, or album tasks belong to
  this feature; its API data is derived from existing match records.
- Follow `specs/011-team-goal-visualizations/quickstart.md` for local setup
  and end-to-end validation.
