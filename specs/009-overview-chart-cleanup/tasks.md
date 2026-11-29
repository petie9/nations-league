---
description: "Implementation tasks for Overview chart cleanup"
---

# Tasks: Overview Chart Cleanup

**Input**: Design documents from `specs/009-overview-chart-cleanup/`

**Prerequisites**: `plan.md` and `spec.md`; supporting decisions in `research.md`, `data-model.md`, `contracts/overview-ui.md`, and `quickstart.md`.

**Scope**: Frontend Overview only. The photo-album, image-import, SQLite schema, and image-processing items in the supplied context are outside the active 009 feature specification and plan. No backend or database changes are included.

**Tests**: Test tasks are included to satisfy the specification's independent-test criteria and the project constitution's coverage requirements.

## Phase 1: Setup

**Purpose**: Project scaffolding, Node tooling, Vite, and Chart.js are already present. No new setup or runtime dependency is needed.

## Phase 2: Foundational

**Purpose**: No shared backend, database, or API prerequisite is needed; the existing Overview lifecycle and chart factory support this frontend refinement.

## Phase 3: User Story 1 - Remove the team-goal panel (Priority: P1)

**Goal**: Remove the Goals by team panel and its dedicated UI while preserving shared Overview filters and unrelated team-analysis views.

**Independent Test**: Open Overview and verify that no team-goal heading, chart, values list, or dedicated selector remains, while shared filters and the other Overview content still work.

### Tests for User Story 1

- [X] T001 Update `frontend/tests/performance/overviewVisualBrowser.mjs` to assert the team-goal panel and dedicated controls are absent while shared Overview filters and independent team-analysis views remain.

### Implementation for User Story 1

- [X] T002 Remove the Goals by team panel and its dedicated control from `frontend/src/views/overview.js`, preserving shared filters, remaining charts, summaries, and Tournament totals.
- [X] T003 [P] Remove the retired team-goal view model, treemap component, styles, and unit tests from `frontend/src/utils/overview.js`, `frontend/src/components/teamGoalsTreemap.js`, `frontend/src/styles/main.css`, and `frontend/tests/team-goals.test.js`; keep the backend `teamGoals` response unchanged.
- [X] T004 [P] Remove the treemap registration and dependency from `frontend/src/components/chartFactory.js`, `package.json`, and `package-lock.json`; update `frontend/tests/chartFactory.test.js`, remove the treemap browser test, and remove its `test:performance` script reference from `frontend/tests/performance/teamGoalsTreemapBrowser.mjs` and `package.json`.

**Checkpoint**: Overview no longer exposes team-goal UI, and shared filters and unrelated team-analysis charts remain functional.

## Phase 4: User Story 2 - Read goal splits on the matchday chart (Priority: P1)

**Goal**: Show filtered home and away goal values inside the stacked matchday columns and remove the separate matchday-goals table.

**Independent Test**: Verify the values drawn for each eligible matchday match the active filtered data, including zero and unknown-matchday cases, and that no separate matchday table appears.

### Tests for User Story 2

- [X] T005 [P] Update `frontend/tests/overview.test.js` to cover the matchday chart's data-derived accessible description, home/away values, zero values, unknown matchday, and incomplete-score semantics.
- [X] T006 [P] Update `frontend/tests/performance/goalsTrendBrowser.mjs` and `frontend/tests/chartFactory.test.js` to verify filtered in-chart labels, zero-baseline placement, the absent matchday table, and preserved filter, empty, incomplete-score, and stale-state behavior.

### Implementation for User Story 2

- [X] T007 [P] Add the data-derived matchday-goals accessible description to the read model in `frontend/src/utils/overview.js`, preserving zero values and leaving missing subtotals as unavailable rather than converting them to zero.
- [X] T008 [P] Add an opt-in segment-value drawing plugin to `frontend/src/components/chartFactory.js`; draw positive values inside their bar segments, place zero labels at the plot baseline, and leave unrelated charts unchanged.
- [X] T009 Enable the value-label option and accessible description, and remove the Goals by matchday data table in `frontend/src/views/overview.js` and its now-unused rows from `frontend/src/utils/overview.js`; retain the legend, incomplete-score notice, and existing empty/error cleanup behavior.

**Checkpoint**: The matchday chart displays current filtered home/away counts inside its columns, without a duplicate visible table.

## Phase 5: User Story 3 - Remove the results data table (Priority: P2)

**Goal**: Keep the completed-results chart, summary, and Tournament totals while removing the duplicate Category/Home wins/Draws/Away wins table.

**Independent Test**: Verify the completed-results chart and its summary remain, the duplicate results table is absent, and the Tournament totals table still contains its existing metrics.

### Tests for User Story 3

- [X] T010 [P] Update `frontend/tests/performance/overviewVisualBrowser.mjs` to verify the completed-results chart, results summary, and Tournament totals remain visible while the duplicate results table is absent.
- [X] T011 [P] Update `frontend/tests/overview.test.js` to cover the completed-results chart's data-derived accessible description and its matchday outcome counts.

### Implementation for User Story 3

- [X] T012 Add the data-derived completed-results accessible description to `frontend/src/utils/overview.js`, retaining existing outcome counts and unknown-result semantics.
- [X] T013 Disable the completed-results chart's visible data table and wire its accessible description in `frontend/src/views/overview.js`; preserve the chart, summary, and Tournament totals table.

**Checkpoint**: The results chart remains accessible without its duplicate data table, and Tournament totals are unchanged.

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Document the revised Overview and validate the feature end to end.

- [X] T014 [P] Update the Overview feature description in `README.md` to document removal of the team-goal section and visible chart tables, and the in-chart matchday values.
- [X] T015 [P] Update `specs/009-overview-chart-cleanup/quickstart.md` with the final focused and full validation commands and expected chart/table behavior.
- [X] T016 Update dependent browser readiness checks in `frontend/tests/performance/combinedAnalyticsBrowser.mjs` and `frontend/tests/performance/dashboardBrowserPerformance.mjs` to wait for the results chart instead of its removed table, then run the focused tests, `npm test`, `npm run test:performance`, and `npm run build` described in `specs/009-overview-chart-cleanup/quickstart.md`.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No work is required; existing project tooling is used.
- **Foundational (Phase 2)**: No shared prerequisite changes are required.
- **User Story 1 (Phase 3)**: Can start immediately. Its browser regression test precedes implementation.
- **User Story 2 (Phase 4)**: Follows User Story 1 because both change the shared Overview view and chart factory; its tests precede its implementation.
- **User Story 3 (Phase 5)**: Follows User Story 2 because it changes the same Overview view and view model; its tests precede its implementation.
- **Polish (Phase 6)**: Documentation and full validation follow all three stories.

### User Story Dependencies

- **US1 (P1)**: Independent of other stories and the first implementation increment.
- **US2 (P1)**: No data dependency on US1, but sequence after US1 to avoid conflicting edits to `frontend/src/views/overview.js` and `frontend/src/components/chartFactory.js`.
- **US3 (P2)**: No data dependency on earlier stories, but sequence after US2 to avoid conflicting edits to `frontend/src/views/overview.js` and `frontend/src/utils/overview.js`.

### Within Each User Story

- Add or update the focused regression tests before the corresponding implementation.
- In US1, complete T002 before the independent cleanup tasks T003 and T004.
- In US2, T005 and T006 can run in parallel; after they pass as failing regressions, T007 and T008 can run in parallel, followed by T009.
- In US3, T010 and T011 can run in parallel; then implement T012 before integrating it in T013.
- Do not remove or change the backend `teamGoals` response or OpenAPI contract.

### Parallel Opportunities

- **US1**: T003 and T004 can run in parallel after T002.
- **US2**: T005 and T006 can run in parallel; T007 and T008 can run in parallel after the tests are prepared.
- **US3**: T010 and T011 can run in parallel.
- **Polish**: T014 and T015 can run in parallel; T016 runs after them and all implementation tasks.

## Parallel Examples

### User Story 2

```text
Task: T005 — update matchday view-model tests in frontend/tests/overview.test.js
Task: T006 — update matchday browser checks in frontend/tests/performance/goalsTrendBrowser.mjs

After both tests are prepared:
Task: T007 — add matchday accessible description in frontend/src/utils/overview.js
Task: T008 — add opt-in value labels in frontend/src/components/chartFactory.js
```

### User Story 3

```text
Task: T010 — update results chart browser checks in frontend/tests/performance/overviewVisualBrowser.mjs
Task: T011 — update results accessible-description tests in frontend/tests/overview.test.js
```

## Implementation Strategy

### Incremental delivery

1. Complete US1 to remove the unrequested team-goal UI without changing shared filters or backend compatibility.
2. Complete US2 as the primary chart-reading increment: filtered in-chart values, accessible description, and no matchday data table.
3. Complete US3 to remove the duplicate results table while retaining the chart, summary, and Tournament totals.
4. Update documentation and run focused tests, browser checks, the full test suites, and production build.

### Suggested MVP

US1 is the smallest independently deliverable increment. The recommended user-visible MVP includes both P1 stories (US1 and US2); US3 is the P2 cleanup increment.

## Notes

- Every task uses the required checkbox, sequential ID, optional parallel marker, story label where applicable, and concrete repository file paths.
- No image importing, thumbnail generation, album grouping, REST API, or SQLite schema tasks are included because they are not part of the active 009 specification or plan.
