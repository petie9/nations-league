---
description: "Implementation tasks for Overview goal distribution charts"
---

# Tasks: Overview Goal Distribution Charts

**Input**: Design documents from `specs/008-overview-goal-charts/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/overview-api.md](./contracts/overview-api.md), [contracts/overview-ui.md](./contracts/overview-ui.md), [quickstart.md](./quickstart.md)

**Organization**: Tasks are grouped by user story so each chart can be implemented and validated as an incremental user-facing outcome.

**Scope note**: No database migration or schema creation is required. The implementation uses existing `matches` and `teams` records and adds filtered read-only aggregations.

## Phase 1: Setup

**Purpose**: Add the minimal visualization dependency and register the dedicated treemap browser check.

- [X] T001 [P] Add `chartjs-chart-treemap` to `package.json`, update `package-lock.json`, and register `frontend/tests/performance/teamGoalsTreemapBrowser.mjs` in the `test:performance` script.

---

## Phase 2: Foundational API and Contract

**Purpose**: Define and implement the shared filtered response required by both goal charts.

- [X] T002 [P] Add service unit cases in `backend/tests/unit/overviewService.test.js` for team totals, home/away totals, 0–0 scores, incomplete score pairs, unknown matchdays, and league/group/date/matchday filters; verify the new expectations fail before service changes.
- [X] T003 [P] Add response assertions in `backend/tests/integration/overview.test.js` for `teamGoals` and the expanded `goalsByMatchday` rows, including zero and `null` values; verify the assertions fail before service changes.
- [X] T004 [P] Extend `specs/001-nations-league-analytics/contracts/openapi.yaml` with the `teamGoals` response schema and `homeGoals`/`awayGoals` fields while preserving existing fields and nullability rules.
- [X] T005 Extend `backend/src/services/overviewService.js` to return filtered team goal totals and home/away matchday subtotals from completed matches with both scores present, retaining zero-goal teams and existing incomplete-score counts; depends on T002-T004.

**Checkpoint**: The API contract and implementation provide identical, independently tested goal data for both chart stories.

---

## Phase 3: User Story 1 - Compare goals scored by team (Priority: P1)

**Goal**: Show a league-grouped treemap whose tile areas represent filtered team goals, with every team total available as readable text.

**Independent Test**: Compare tile/table values against independently summed eligible match scores with no filters and with league or matchday filters; confirm zero-goal teams remain in the table.

### Tests for User Story 1

- [X] T006 [P] [US1] Add model tests in `frontend/tests/team-goals.test.js` for league grouping, proportional goal values, deterministic order, filtered inputs, zero totals, and an empty result.
- [X] T007 [P] [US1] Add browser regressions in `frontend/tests/performance/teamGoalsTreemapBrowser.mjs` for rendered team/league labels, accessible values, filter updates, zero-goal rows, no-results state, and mobile layout.

### Implementation for User Story 1

- [X] T008 [US1] Extend `frontend/src/utils/overview.js` to map `teamGoals` into ordered league groups and team values for the treemap and its complete accessible table; depends on T005 and T006.
- [X] T009 [US1] Create `frontend/src/components/teamGoalsTreemap.js` to register and render `chartjs-chart-treemap`, using league groups and `goals` as the area key and exposing all values through a readable HTML table; depends on T001 and T008.
- [X] T010 [US1] Integrate the Goals by team panel, loading/empty/error states, active filters, table association, and chart cleanup in `frontend/src/views/overview.js`; depends on T005, T008, and T009.
- [X] T011 [US1] Add responsive treemap panel and label styling in `frontend/src/styles/main.css`; depends on the panel markup from T010.

**Checkpoint**: The treemap independently reflects the filtered match totals, and all eligible teams—including zero-goal teams—can be read in its data alternative.

---

## Phase 4: User Story 2 - Compare home and away goals by matchday (Priority: P1)

**Goal**: Replace the matchday goal line chart with stacked columns, retaining separate, accessible home and away totals.

**Independent Test**: For each filtered matchday, compare the two chart segments and accessible table values with independent sums from eligible completed match rows; verify unknown-matchday and incomplete-score handling.

### Tests for User Story 2

- [X] T012 [P] [US2] Add frontend model assertions in `frontend/tests/overview.test.js` for home/away stacked datasets, total consistency, unknown matchday, incomplete scores, and empty results.
- [X] T013 [P] [US2] Update `frontend/tests/performance/goalsTrendBrowser.mjs` to verify stacked home/away columns, colors, accessible values, unknown matchday, filter updates, and incomplete-score messaging.
- [X] T014 [P] [US2] Update `frontend/tests/performance/overviewVisualBrowser.mjs` to expect exactly the intended Overview bar chart while preserving responsive and no-results assertions.

### Implementation for User Story 2

- [X] T015 [P] [US2] Extend the matchday projection in `frontend/src/utils/overview.js` to create separate home-goal and away-goal series, an explicit unknown-matchday category when scored matches exist, and table rows that preserve `null` versus zero; depends on T005 and T012-T014.
- [X] T016 [US2] Extend `frontend/src/components/chartFactory.js` with an opt-in stacked-axis setting for bar charts without changing other chart defaults; depends on T012-T014.
- [X] T017 [US2] Replace the Goals by matchday line rendering with the stacked bar configuration and update incomplete-score/empty states in `frontend/src/views/overview.js`; depends on T010, T015, and T016.

**Checkpoint**: Each filtered matchday displays correct home and away score totals, and unknown or incomplete data is not silently hidden or converted to zero.

---

## Phase 5: Polish and Cross-Cutting Validation

**Purpose**: Document the user-visible changes and verify the feature alongside existing Overview behavior.

- [X] T018 [P] Update the Overview description in `README.md` to document the team goal treemap, stacked home/away matchday chart, and accessible data alternatives.
- [X] T019 Run the focused commands and expected scenarios in `specs/008-overview-goal-charts/quickstart.md`, then run `npm test`, `npm run test:performance`, and `npm run build`; resolve any regressions before marking the feature complete.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: T001 is required before importing and rendering the treemap package.
- **Foundational API (Phase 2)**: T002, T003, and T004 can run in parallel; T005 depends on the tests and contract and blocks both user stories.
- **User Story 1 (Phase 3)**: Depends on T001 and T005. Its tests T006 and T007 can run in parallel before its implementation tasks.
- **User Story 2 (Phase 4)**: Depends on T005. Its tests T012-T014 can run in parallel before implementation. Implementation follows Story 1 because both stories update the shared Overview view and view-model files; each story retains its own independent validation.
- **Polish (Phase 5)**: T019 depends on all implementation and documentation tasks.

### User Story Dependencies

- **User Story 1 (P1)**: Starts after the treemap dependency and shared API are ready; it does not depend on User Story 2.
- **User Story 2 (P1)**: Its data contract does not depend on User Story 1, but its shared frontend files are edited after Story 1 to avoid conflicting edits.

### Parallel Opportunities

- T002, T003, and T004 work on separate backend test, integration test, and OpenAPI files.
- T006 and T007 work on separate frontend model and browser-test files.
- T012, T013, and T014 work on separate frontend model, browser behavior, and overview visual regression files.
- T015 and T016 work on separate frontend view-model and chart-factory files after the Story 2 tests are in place.

## Parallel Examples

### Foundational API

```text
Task: T002 service unit cases in backend/tests/unit/overviewService.test.js
Task: T003 API integration cases in backend/tests/integration/overview.test.js
Task: T004 OpenAPI response schema in specs/001-nations-league-analytics/contracts/openapi.yaml
```

### User Story 1

```text
Task: T006 team-goal view-model tests in frontend/tests/team-goals.test.js
Task: T007 treemap browser regressions in frontend/tests/performance/teamGoalsTreemapBrowser.mjs
```

### User Story 2

```text
Task: T012 matchday model tests in frontend/tests/overview.test.js
Task: T013 stacked-chart browser tests in frontend/tests/performance/goalsTrendBrowser.mjs
Task: T014 overview chart-count regression in frontend/tests/performance/overviewVisualBrowser.mjs
```

## Implementation Strategy

### MVP First

1. Complete T001-T005 to make the filtered API contract ready.
2. Complete User Story 1 (T006-T011) and validate the team treemap independently.
3. User Story 1 is the MVP: it adds a useful distribution view while preserving the existing matchday chart.

### Incremental Delivery

1. Add and verify the team-goal treemap.
2. Replace the matchday line chart with stacked home/away columns and independently validate the score split.
3. Complete cross-cutting browser, build, and full-suite validation.

## Notes

- Every task uses the required checkbox, sequential ID, optional `[P]` marker, required user-story label in story phases, and an actionable file path.
- Tests are written before their corresponding implementation and should fail for the missing behavior before code changes.
- No image importing, EXIF extraction, thumbnail generation, album grouping, or database schema creation is included because those requirements are outside the selected Overview goal-chart feature.
