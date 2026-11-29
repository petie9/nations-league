---
description: "Implementation tasks for Venue Group Goal Trends"
---

# Tasks: Venue Group Goal Trends

**Input**: Design documents from `specs/012-venue-group-goal-trends/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

**Tests**: Focused unit, API integration, and browser regression tests are included, as required by the feature plan and project constitution.

**Scope note**: The photo-album requirements in the task-generation input do not belong to this approved Nations League feature. The application already has its SQLite schema, API, and frontend infrastructure; this feature adds no image importer, metadata extraction, thumbnail generation, database migration, or new API endpoint.

## Phase 1: Setup

**Purpose**: Reuse the existing Node.js, Vite, API, and browser-test setup. No project initialization or dependency changes are required.

## Phase 2: Foundational

**Purpose**: Reuse the existing rankings roster, country picker, and league/group-filtered Overview API. No shared infrastructure, database schema, or API route changes are required before the user stories.

---

## Phase 3: User Story 1 - View goal trends for a selected country's group (Priority: P1)

**Goal**: In Venues, show an accessible matchday streamgraph for every team in the selected country's league/group, with accurate completed-match totals and no stale data after selection changes.

**Independent Test**: Select countries from two different groups and verify the heading, full team roster, ascending numbered matchdays, zero-filled values, and exact team/matchday details. Confirm unknown matchday goals are disclosed but not plotted, incomplete scores are excluded, and clearing, empty, error, and mobile states contain no stale values or page-level horizontal overflow.

### Tests for User Story 1

- [X] T001 [P] [US1] Add failing view-model cases to `frontend/tests/team-goal-visualizations.test.js` for complete group roster coverage, aggregation by team and matchday, ascending matchdays, zero-filled missing values, unknown-matchday exclusion and notice totals, and empty input.
- [X] T002 [P] [US1] Extend `backend/tests/integration/overview.test.js` to verify that league-plus-group filtering returns only that group's `teamGoalsByMatchday` rows and excludes matches with incomplete scores.
- [X] T003 [P] [US1] Create `frontend/tests/performance/venueGroupGoalsBrowser.mjs` to cover group selection and change, group-only layers and exact accessible values, clearing, empty and failed requests, and mobile overflow.

### Implementation for User Story 1

- [X] T004 [US1] Create the pure group-trend view-model in `frontend/src/utils/teamGoalTrends.js`; seed series from the selected group's full rankings roster, merge API rows by team ID and matchday, sort numbered matchdays, zero-fill absent pairs, and summarize but exclude null-matchday goals.
- [X] T005 [P] [US1] Adapt `frontend/src/components/teamGoalsStreamgraph.js` to render only the supplied group view-model, remove its data-table output, and provide a group heading, visible team legend, chart explanation, and exact pointer/keyboard details.
- [X] T006 [US1] Integrate the existing country picker, rankings roster, and `getOverview({ league, group })` data into `frontend/src/views/venues.js`; clear prior values on selection changes, guard against out-of-order responses, and render selection, loading, empty, error, and unknown-matchday notice states. Depends on T004 and T005.
- [X] T007 [P] [US1] Add responsive streamgraph, legend, axis, and state styles in `frontend/src/styles/main.css` without introducing page-level horizontal overflow.
- [X] T008 [US1] Register `frontend/tests/performance/venueGroupGoalsBrowser.mjs` in the `test:performance` script in `package.json`. Depends on T003.

**Checkpoint**: The selected group trend works independently in Venues, including changes and failure states, and its unit, API, and browser tests pass.

---

## Phase 4: User Story 2 - Remove the goal tables and matchday chart from Overview (Priority: P1)

**Goal**: Remove both requested data tables and the matchday streamgraph from Overview while retaining the team-goal distribution chart and unrelated Overview behavior.

**Independent Test**: Open Overview and verify that the Country/Goals table, Country/Matchday table, and Goals across matchdays chart are absent; verify the team-goal distribution and unrelated charts and filters remain usable.

### Tests for User Story 2

- [X] T009 [P] [US2] Extend `frontend/tests/performance/overviewVisualBrowser.mjs` to assert both goal tables and the matchday streamgraph are absent while the team-goal distribution and unrelated Overview content remain available.

### Implementation for User Story 2

- [X] T010 [P] [US2] Remove Country/Goals table construction from `frontend/src/components/teamGoalsVoronoi.js`; retain country names and exact goal totals in accessible chart labels/details.
- [X] T011 [P] [US2] Remove the matchday streamgraph panel, table references, and associated data/loading/error handling from `frontend/src/views/overview.js` and `frontend/src/utils/overview.js`, preserving unrelated Overview charts and filters.
- [X] T012 [P] [US2] Update `README.md` to describe the retained team-goal distribution and the group-scoped matchday trend on Venues, and remove references to the deleted Overview tables/chart.

**Checkpoint**: Overview has no requested goal tables or matchday chart; its team-goal distribution and unrelated interactions still work.

---

## Phase 5: Polish & Cross-Cutting Validation

**Purpose**: Verify the two P1 stories together against the specification and existing regression suites.

- [X] T013 Run the validation commands documented in `specs/012-venue-group-goal-trends/quickstart.md` (`npm test`, `npm run test:performance`, and `npm run build`); fix any regressions in the affected source and test files.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No implementation work; the repository and required tooling already exist.
- **Foundational (Phase 2)**: No new foundation work; existing rankings, API, database, and frontend infrastructure are reused.
- **User Stories (Phases 3-4)**: Both can start after the existing infrastructure is available. The stories are independently implementable; completing both is required for the full feature.
- **Polish (Phase 5)**: Depends on both user stories being complete.

### User Story Dependencies

- **User Story 1 (P1)**: No dependency on User Story 2. The group-scoped Venues trend can be tested independently.
- **User Story 2 (P1)**: No dependency on User Story 1. Overview cleanup can be tested independently; both stories must be complete for the requested relocation to be finished.

### Within Each User Story

- Tests are added before their corresponding implementation.
- In User Story 1, the view-model and chart component can be implemented in parallel; the Venues integration depends on both.
- In User Story 2, the Voronoi-table removal, Overview cleanup, and README update touch separate files and can proceed in parallel after the browser regression is defined.
- T008 depends on T003 because the browser test must exist before it is added to the npm script.

### Parallel Opportunities

- T001, T002, and T003 use separate test files and can be authored in parallel.
- T004, T005, and T007 use separate files and can be implemented in parallel; T006 integrates the finished view-model and component.
- T009, T010, T011, and T012 use separate files and can be worked on in parallel, with the test written before validating the cleanup.
- User Stories 1 and 2 can be assigned independently after their test work is scoped.

## Parallel Example: User Story 1

```text
Task: T001 - Add group-trend view-model tests in frontend/tests/team-goal-visualizations.test.js
Task: T002 - Add group-filter API assertions in backend/tests/integration/overview.test.js
Task: T003 - Create the Venues group-trend browser regression in frontend/tests/performance/venueGroupGoalsBrowser.mjs

After the tests are in place:
Task: T004 - Implement the group-goal view-model in frontend/src/utils/teamGoalTrends.js
Task: T005 - Adapt the streamgraph component in frontend/src/components/teamGoalsStreamgraph.js
Task: T007 - Add responsive styles in frontend/src/styles/main.css
```

## Implementation Strategy

### MVP

Both P1 stories are needed for a useful first release: implement the group-scoped Venues streamgraph and remove its former Overview presentation and requested tables. Delivering only one would leave the chart in both locations or fail to provide it in the selected-country context.

### Incremental Delivery

1. Add and pass the view-model and API tests.
2. Implement and independently verify the Venues group trend.
3. Implement and independently verify the Overview cleanup.
4. Run all validation commands in T013 and resolve regressions.

## Notes

- Every task uses the required checkbox, sequential ID, optional parallel marker, story label where applicable, and explicit repository file path.
- No image-processing, photo-album, database-schema, or new-endpoint work is in scope for this feature.
- Do not mark tasks complete until their tests or validation have passed.
