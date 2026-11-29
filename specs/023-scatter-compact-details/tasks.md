# Tasks: Compact Scatter Details

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md), [presentation contract](./contracts/presentation.md)

## Phase 1: Setup

Existing project and browser fixture are reused; no setup work is required.

## Phase 2: Foundational

No separate foundational work is required.

## Phase 3: User Story 1 - Read a cleaner chart (P1)

**Goal**: Equal-sized dark-green shared markers and no pictured text.
**Independent Test**: Check markers, removed text and nonzero exclusion disclosure at desktop and mobile widths.

- [X] T001 [US1] Add browser regressions for dark-green equal-size markers, removed snapshot and legend texts, and nonzero exclusions in `frontend/tests/performance/teamAttemptsGoalsBrowser.mjs`.
- [X] T002 [US1] Remove pictured text, retain nonzero exclusion reporting, and update shared marker appearance in `frontend/src/views/overview.js`, `frontend/src/components/teamAttemptsGoalsScatter.js` and `frontend/src/styles/main.css`.

## Phase 4: User Story 2 - Inspect points without a nearby-position menu (P1)

**Goal**: Temporary compact details with accessible exact values for individual, shared and extremely close positions.
**Independent Test**: Inspect and dismiss details by pointer, keyboard and touch at desktop and 390px, including long names and close positions.

- [X] T003 [US2] Replace nearby-choice assertions with focused regressions for temporary details, close points, dismissal, accessibility and responsive overflow in `frontend/tests/performance/teamAttemptsGoalsBrowser.mjs`.
- [X] T004 [US2] Replace the persistent nearby-choice interface with a compact dismissible overlay while retaining exact values and bounded hit regions in `frontend/src/components/teamAttemptsGoalsScatter.js` and `frontend/src/styles/main.css`.

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T005 Update chart usage documentation in `README.md`.
- [X] T006 Run the build and focused browser suite from `specs/023-scatter-compact-details/quickstart.md`, including existing lifecycle cases, and address feature regressions.

## Dependencies & Execution Order

US1 and US2 are independently testable but share component, styles, and test files; execute sequentially. T001 precedes T002; T003 precedes T004; polish follows both.

## Parallel Opportunities

README documentation can be drafted independently of component work. Avoid concurrent edits to the same test, component or styles.

## Implementation Strategy

Deliver US1 as the MVP, followed by US2 and focused validation.
