# Tasks: Shot Conversion Chart

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md), [presentation contract](./contracts/presentation.md)

## Phase 1: Setup

Existing project and dependencies suffice; no setup changes are required.

## Phase 2: Foundational

The existing team-statistics snapshot and conversion formatter provide the shared foundation.

## Phase 3: User Story 1 - Compare team conversion visually (P1, MVP)

**Goal**: Show all eligible team conversion values as labeled ranked bars.
**Independent Test**: Check teams at 25.0%, 10.0%, 0.0% and unavailable, including ties and rates above 100%.

- [X] T001 [P] [US1] Add conversion chart model tests for ordering, proportional widths, ties, zero attempts, all-zero values and extreme finite inputs in `frontend/tests/overview.test.js`.
- [X] T002 [P] [US1] Add browser tests for chart labels, bars, unavailable teams and scatter consistency in `frontend/tests/performance/teamAttemptsGoalsBrowser.mjs`.
- [X] T003 [US1] Derive ranked chart rows from the existing snapshot and formatter in `frontend/src/utils/overview.js`: positive attempts use the one-decimal percentage; zero attempts are identified separately; ties use team name then ID; scale is relative to the largest displayed rate.
- [X] T004 [US1] Render accessible labeled bars and zero-attempt names using the model in `frontend/src/components/teamConversionChart.js`.
- [X] T005 [US1] Integrate the chart into the existing snapshot lifecycle in `frontend/src/views/overview.js`.

## Phase 4: User Story 2 - Use the charts across devices and states (P2)

**Goal**: Preserve scatter behavior and make the new chart usable at desktop and mobile widths.
**Independent Test**: Compare placement at desktop and 390px, scroll by keyboard and touch, and exercise empty/error/navigation states.

- [X] T006 [US2] Add browser coverage for responsive placement, keyboard/touch scrolling, loading, empty, error, exclusion and navigation in `frontend/tests/performance/teamAttemptsGoalsBrowser.mjs`.
- [X] T007 [US2] Style side-by-side and stacked charts, readable labels and accessible bounded scrolling in `frontend/src/styles/main.css`.

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T008 Update Overview chart usage in `README.md`.
- [X] T009 Run the unit, build and browser checks described in `specs/025-shot-conversion-chart/quickstart.md`; resolve regressions.

## Dependencies & Execution Order

T001 and T002 can be authored independently; T003 precedes T004 and T005. T006 follows T002 because both touch the same browser test file. T007 can proceed independently from model work. T008 is independent. T009 follows all changes.

### Parallel Examples

- US1: T001 and T002 touch separate test files.
- US2: T007 can proceed independently of US1 model logic; T006 follows T002.

## Implementation Strategy

Deliver US1 as the MVP, then validate responsive and state behavior for US2. Reuse the same request and preserve existing interactions throughout.
