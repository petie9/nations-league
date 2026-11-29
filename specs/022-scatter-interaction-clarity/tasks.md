# Tasks: Scatter Interaction Clarity

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md), [presentation contract](./contracts/presentation.md)

## Phase 1: Setup

Existing project and browser fixture are reused; no setup work is required.

## Phase 2: Foundational

No separate foundational work is required.

## Phase 3: User Story 1 - Inspect teams intentionally (P1)

**Goal**: Local, understandable interaction and accessible disambiguation for very close points.
**Independent Test**: Check blank-space click and tap, visible marker focus, and exact values for three closely spaced positions with mouse, touch and keyboard at desktop and 390px.

- [X] T001 [US1] Add focused failing browser regressions for local blank-space interaction, local focus indication, and three nearby distinct teams including touch disambiguation in `frontend/tests/performance/teamAttemptsGoalsBrowser.mjs`.
- [X] T002 [US1] Restrict hit regions and implement local focus and explicit nearby-position selection while retaining true coordinates and exact values in `frontend/src/components/teamAttemptsGoalsScatter.js` and `frontend/src/styles/main.css`.

## Phase 4: User Story 2 - Compare positions without overpowering markers (P1)

**Goal**: Subtle, accessible shared markers.
**Independent Test**: Compare shared and individual marker size, outlines, non-color distinction and legend at desktop and 390px, and inspect all shared team values.

- [X] T003 [US2] Update browser assertions for equally sized, non-color-distinguishable shared markers and matching legend at both widths in `frontend/tests/performance/teamAttemptsGoalsBrowser.mjs`.
- [X] T004 [US2] Render subtle shared markers and matching legend without a heavy extra outline in `frontend/src/components/teamAttemptsGoalsScatter.js` and `frontend/src/styles/main.css`.

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T005 Update scatter usage and shared-marker documentation in `README.md`.
- [X] T006 Run the build and focused browser regression suite from `specs/022-scatter-interaction-clarity/quickstart.md`, including existing lifecycle cases, and address failures caused by this feature.

## Dependencies & Execution Order

US1 and US2 have no conceptual dependency, but edit the same component, styles, and test file; execute their tasks sequentially. T001 precedes T002; T003 precedes T004; T005 and T006 follow implementation.

## Parallel Opportunities

The documentation update in `README.md` can be prepared independently of the US1 and US2 source edits; do not parallelize tasks editing the same files.

## Implementation Strategy

Complete and validate US1 as the MVP, then US2, documentation, and the focused regression suite.
