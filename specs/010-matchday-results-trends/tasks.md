---
description: "Implementation tasks for Matchday Results Trends"
---

# Tasks: Matchday Results Trends

**Input**: Design documents from `specs/010-matchday-results-trends/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/overview-ui.md`

**Organization**: Tasks are grouped by user story so each behavior can be implemented and verified independently.

**Scope**: This is a frontend-only refinement. Existing Node.js, Vite, Chart.js, test infrastructure, and Overview API response are sufficient. No project initialization, backend, database schema, migration, or dependency changes are required. The pasted image-album requirements are outside this feature.

## Phase 1: Setup

**Purpose**: The repository and frontend tooling are already initialized; no setup changes are needed.

## Phase 2: Foundational

**Purpose**: No new shared infrastructure is needed. The existing filtered `resultsByMatchday` response is the source for this feature.

---

## Phase 3: User Story 1 - Read matchday win totals and changes (Priority: P1)

**Goal**: Show the total known wins for each matchday and the signed change from the immediately preceding numbered matchday, while retaining the current outcome chart and summary.

**Independent Test**: With consecutive matchdays in Overview, verify that each total equals `homeWins + awayWins` and each available change equals the current total minus the immediately preceding numbered matchday. Verify first/gapped/unknown matchdays show `N/A`, filters recalculate the values, and the chart remains accessible and legible on mobile.

### Tests for User Story 1

- [X] T001 [P] [US1] Add `createOverviewViewModel` unit cases in `frontend/tests/overview.test.js` for positive, negative, and zero deltas; the first numbered matchday; a missing immediate predecessor; an unknown-matchday bucket; and totals excluding draws and unknown outcomes.
- [X] T002 [P] [US1] Add plugin drawing tests in `frontend/tests/chartFactory.test.js` for total labels inside bars and signed or `N/A` change labels above bars, including preservation of existing labels when no change labels are provided.
- [X] T003 [P] [US1] Extend `frontend/tests/performance/overviewVisualBrowser.mjs` to verify the win-trend chart, its accessible description, filter-driven updates, empty/error cleanup, and absence of page-level horizontal overflow at desktop and mobile widths; update `frontend/tests/performance/goalsTrendBrowser.mjs` to scope its bar-chart assertions to the goals chart.

### Implementation for User Story 1

- [X] T004 [US1] Derive total wins, immediate-predecessor deltas, chart labels, and a data-derived accessible description from the filtered result buckets in `frontend/src/utils/overview.js`; use `N/A` when the required comparison baseline is unavailable.
- [X] T005 [US1] Extend `segmentValueLabelsPlugin` in `frontend/src/components/chartFactory.js` to draw optional per-datum change labels above bars while retaining the existing total-label behavior and leaving charts without change labels unchanged.
- [X] T006 [US1] Add the **Total wins by matchday** chart to `frontend/src/views/overview.js`, using the derived model and existing chart factory; render it from each filtered response and destroy/clear it on filter reload, empty/error states, and view cleanup.

**Checkpoint**: The outcome chart and summary remain visible, and the additional chart accurately displays filtered totals and changes with accessible descriptions.

---

## Phase 4: User Story 2 - Remove Tournament totals (Priority: P1)

**Goal**: Remove the Tournament totals heading, panel, table, and all metric rows without removing the completed-results chart or its existing summary.

**Independent Test**: Open Overview and verify that no Tournament totals heading or panel exists, while the completed-results chart and its home-win/draw/away-win summary remain available.

### Tests for User Story 2

- [X] T007 [US2] Update `frontend/tests/overview.test.js` and `frontend/tests/performance/overviewVisualBrowser.mjs` to assert that the metric projection and Tournament totals UI are absent while the completed-results chart and summary remain.

### Implementation for User Story 2

- [X] T008 [P] [US2] Remove `renderOverviewTable`, the totals panel/table construction, and all load/error handling references to that panel from `frontend/src/views/overview.js`.
- [X] T009 [P] [US2] Remove `formatMetric` and `tableRows` from `frontend/src/utils/overview.js`, retaining the results chart, summary, goals chart, and incomplete-score values.

**Checkpoint**: No Tournament totals UI or unused metric projection remains; existing completed-results content is preserved.

---

## Final Phase: Polish and Cross-Cutting Concerns

**Purpose**: Update user-facing documentation and run the feature's focused and full validation.

- [X] T010 Update the Overview behavior description in `README.md` and the expected outcomes in `specs/010-matchday-results-trends/quickstart.md` to document the win-trend chart and the complete removal of Tournament totals.
- [X] T011 Run the focused unit tests, Overview browser checks, full test suites, and production build using the commands in `package.json` and `specs/010-matchday-results-trends/quickstart.md`; resolve regressions caused by this feature.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No work is required; the project and test tooling already exist.
- **Foundational (Phase 2)**: No work is required; the existing filtered Overview response supplies all required inputs.
- **User Story 1 (Phase 3)**: Can begin immediately. Complete its test tasks before the corresponding implementation tasks.
- **User Story 2 (Phase 4)**: Implement after User Story 1 because both stories change the same Overview view/model and browser test files.
- **Polish (Final Phase)**: Depends on both user stories being complete.

### User Story Dependencies

- **US1 (P1)**: No dependency on another story. It is the MVP increment.
- **US2 (P1)**: Follow US1 to avoid concurrent edits to `frontend/src/views/overview.js`, `frontend/src/utils/overview.js`, and `frontend/tests/performance/overviewVisualBrowser.mjs`.

### Within Each User Story

- Write or update tests before implementing the behavior they verify.
- For US1, T004 and T005 can proceed independently after their respective unit tests; T006 integrates both.
- For US2, T008 and T009 can proceed independently after T007 because they edit separate source files.
- Run T011 only after implementation and documentation tasks are complete.

### Parallel Opportunities

- **US1 tests**: T001, T002, and T003 edit separate test files and can be prepared in parallel.
- **US1 implementation**: T004 and T005 edit separate source files and can proceed in parallel after T001 and T002; T006 follows both.
- **US2 implementation**: T008 and T009 edit separate source files and can proceed in parallel after T007.

---

## Parallel Examples

### User Story 1

```text
Run together:
T001 - Add win-total and delta model tests in frontend/tests/overview.test.js
T002 - Add change-label plugin tests in frontend/tests/chartFactory.test.js
T003 - Add browser behavior checks in frontend/tests/performance/overviewVisualBrowser.mjs

After the tests are in place, run together:
T004 - Derive trend values in frontend/src/utils/overview.js
T005 - Draw optional change labels in frontend/src/components/chartFactory.js

Then integrate both in:
T006 - Add the trend chart and lifecycle handling in frontend/src/views/overview.js
```

### User Story 2

```text
First add absence/preservation assertions in T007.
Then run together:
T008 - Remove the totals UI from frontend/src/views/overview.js
T009 - Remove the metric projection from frontend/src/utils/overview.js
```

---

## Implementation Strategy

### MVP First

1. Complete US1 tests and implementation (T001-T006).
2. Validate the win-trend chart and existing results presentation.
3. Complete US2 tests and implementation (T007-T009).
4. Update documentation and run full validation (T010-T011).

### Incremental Delivery

1. Deliver US1 with correct totals/deltas and independent chart validation.
2. Deliver US2 with the totals section removed and the results summary preserved.
3. Finish documentation and full validation.

---

## Notes

- Every task uses the required checkbox, sequential ID, optional parallel marker, story label where applicable, and explicit file path.
- No backend, API, database, or schema tasks are included because the approved spec and plan explicitly preserve those layers.
- The task list includes unit and browser validation because those are required by the plan and project constitution.
