# Tasks: Player Comparison Visualizations

**Input**: Design documents from `specs/027-player-comparison-visualizations/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, and `quickstart.md`

**Tests**: Focused tests are included because the feature changes core comparison behavior and chart rendering.

**Organization**: Tasks are grouped by user story so each visual improvement can be implemented and validated incrementally.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel with another task in the same phase because it edits a different file and has no incomplete dependency.
- **[Story]**: User story label from `spec.md`.
- Every task specifies the file path it changes or the validation command it runs.

## Phase 1: Setup

**Purpose**: Project setup is not required; the existing frontend and charting dependency already support the feature.

## Phase 2: Foundational

**Purpose**: No new shared infrastructure or data contract is required. The existing comparison response supplies all six metrics and both values.

## Phase 3: User Story 1 - Compare absolute statistics visually (Priority: P1) 🎯 MVP

**Goal**: Preserve the radar overview and replace the raw values table with six independent, compact original-value charts.

**Independent Test**: Select two players and verify that the radar and six per-stat charts show the original totals, each metric has an independent scale, unavailable values are not zero, and no raw-values table is visible.

### Tests for User Story 1

- [X] T001 [US1] Extend model tests for six per-stat raw-value chart series, including zero, equal, and unavailable values in `frontend/tests/player-comparison.test.js`.

### Implementation for User Story 1

- [X] T002 [US1] Update `createPlayerComparisonModel` to expose one original-value comparison dataset per metric while retaining the existing percentile radar data in `frontend/src/utils/playerComparison.js`.
- [X] T003 [US1] Keep the radar and render the six independent original-value charts instead of the raw-values table in `frontend/src/views/player-comparison.js`.
- [X] T004 [US1] Add a responsive compact grid for per-stat charts and a narrow-viewport layout in `frontend/src/styles/main.css`.

**Checkpoint**: User Story 1 is independently usable with the radar overview and table-free original-value comparisons.

---

## Phase 4: User Story 2 - Compare percentile rankings directly (Priority: P2)

**Goal**: Add a paired horizontal percentile chart across all six metrics using a shared 0–100 scale.

**Independent Test**: Verify that both players' available percentiles appear together for every metric on the same 0–100 scale, including close values and unavailable values.

### Tests for User Story 2

- [X] T005 [US2] Add tests for paired percentile chart data and horizontal 0–100 chart configuration, including null values versus zero, in `frontend/tests/player-comparison.test.js` and `frontend/tests/chartFactory.test.js`.

### Implementation for User Story 2

- [X] T006 [US2] Extend chart rendering options for horizontal paired bars and an explicit fixed 0–100 value scale in `frontend/src/components/chartFactory.js`.
- [X] T007 [US2] Add the paired percentile chart model and render it alongside the radar and raw-value mini charts in `frontend/src/utils/playerComparison.js` and `frontend/src/views/player-comparison.js`.

**Checkpoint**: The radar remains the overview while the horizontal chart supports precise percentile comparisons.

---

## Phase 5: User Story 3 - Scan a concise, accessible comparison (Priority: P3)

**Goal**: Minimize visible explanatory text while preserving nonvisual access to every chart value and unavailable state.

**Independent Test**: Inspect the page visually and with assistive technology; confirm no visible raw-values table or redundant explanatory paragraphs remain, and all player names, values, percentiles, and unavailable states are accessible.

### Tests for User Story 3

- [X] T008 [US3] Add tests for concise accessible descriptions of each chart, including both players and unavailable values, in `frontend/tests/player-comparison.test.js`.

### Implementation for User Story 3

- [X] T009 [US3] Build concise accessible chart descriptions from metric values and unavailable states in `frontend/src/utils/playerComparison.js`.
- [X] T010 [US3] Apply chart descriptions, remove redundant explanatory copy, and retain concise selection/status feedback in `frontend/src/views/player-comparison.js`.

**Checkpoint**: The comparison is chart-first and remains understandable without visual chart perception.

---

## Phase 6: Polish & Cross-Cutting Validation

**Purpose**: Verify the full feature and the responsive experience.

- [X] T011 [P] Run focused comparison and chart tests with `node --test frontend/tests/player-comparison.test.js frontend/tests/chartFactory.test.js`.
- [X] T012 [P] Run the production build with `npm run build`.
- [X] T013 Validate the browser flows and narrow viewport from `specs/027-player-comparison-visualizations/quickstart.md`.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No setup tasks; the existing dependencies are sufficient.
- **Foundational (Phase 2)**: No foundational tasks; the current response and chart infrastructure are reusable.
- **User Story 1 (Phase 3)**: Independent MVP; complete its test and implementation tasks in order.
- **User Story 2 (Phase 4)**: Follows User Story 1 because both extend the same comparison model and view.
- **User Story 3 (Phase 5)**: Follows the chart implementations so descriptions cover the final set of visualizations.
- **Polish (Phase 6)**: Run after all desired stories are complete; the focused tests and build can run in parallel.

### User Story Dependencies

- **User Story 1 (P1)**: No dependency on another story.
- **User Story 2 (P2)**: Builds on the same comparison view and model established by User Story 1.
- **User Story 3 (P3)**: Adds accessible descriptions for the charts from User Stories 1 and 2.

### Within Each User Story

- Implement the focused tests before the corresponding feature changes.
- Keep each story independently testable at its checkpoint.
- Avoid parallel tasks that edit the same model or view files.

### Parallel Opportunities

- During final validation, T011 and T012 can run concurrently because they use separate test/build processes.
- User-story implementation tasks share the comparison model and view, so they should proceed in priority order rather than in parallel.

---

## Parallel Example: Final Validation

```text
Task: Run focused comparison and chart tests in frontend/tests/player-comparison.test.js and frontend/tests/chartFactory.test.js
Task: Run npm run build
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Add focused model tests for the original-value charts.
2. Implement the per-stat chart model and table-free comparison view.
3. Validate six independent raw-value scales while preserving the radar and null-versus-zero behavior.

### Incremental Delivery

1. Complete User Story 1 and validate the original-value visualizations.
2. Add User Story 2's shared-scale percentile comparison chart.
3. Add User Story 3's accessible value descriptions and concise copy.
4. Run focused tests, the production build, and the browser checks in `quickstart.md`.

## Notes

- [P] is reserved for tasks that can safely run at the same time without editing the same files.
- The backend, comparison API, percentile population, and raw statistics remain unchanged.
- No visible raw-values table is part of the target experience.
