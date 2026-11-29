# Tasks: Team Shot Efficiency

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md), [presentation contract](./contracts/presentation.md)

## Phase 1: Setup

Existing project and dependencies suffice; no setup changes are required.

## Phase 2: Foundational

Existing team-statistics source and scatter interaction model suffice; no shared infrastructure changes are required.

## Phase 3: User Story 1 - Inspect team efficiency (P1, MVP)

**Goal**: Show each inspected team's conversion without losing exact totals.
**Independent Test**: Inspect 5 goals and 20 attempts with pointer, touch and keyboard and confirm 25.0%, then test zero and shared positions.

- [X] T001 [P] [US1] Add focused conversion calculation tests for positive and zero attempts, zero goals, rounding and rates over 100% in `frontend/tests/overview.test.js`.
- [X] T002 [P] [US1] Add browser interaction and accessible-label tests for conversions including shared, nearby and zero-attempt teams in `frontend/tests/performance/teamAttemptsGoalsBrowser.mjs`.
- [X] T003 [US1] Implement a reusable per-team conversion formatter in `frontend/src/utils/overview.js`: positive attempts use goals / attempts × 100 to one decimal without a 100% cap; zero attempts are unavailable.
- [X] T004 [US1] Append each team's formatted conversion to the existing shared visual and accessible description in `frontend/src/components/teamAttemptsGoalsScatter.js`.

## Phase 4: User Story 2 - Understand and compare the measure (P2)

**Goal**: Explain the measure alongside the unchanged scatter.
**Independent Test**: Read the formula and inspect two teams at desktop and 390px.

- [X] T005 [US2] Add a visible explanation of conversion and total attempts in `frontend/src/views/overview.js`.
- [X] T006 [US2] Verify formula visibility, comparison and mobile overflow in `frontend/tests/performance/teamAttemptsGoalsBrowser.mjs`.

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T007 Update the Overview chart description in `README.md`.
- [X] T008 Run the unit, build and browser checks described in `specs/024-team-shot-efficiency/quickstart.md`; resolve regressions.

## Dependencies & Execution Order

T001 and T002 can be authored independently before implementation; T003 precedes T004. T005 is independent of T003–T004; T006 follows T002 and T005. T007 is independent. T008 follows all implementation and tests.

### Parallel Examples

- US1: T001 and T002 touch separate test files.
- US2: T005 can proceed independently from the US1 calculation; T006 shares the browser test file with T002 and must follow it.

## Implementation Strategy

Deliver US1 as the MVP, then add the explanatory text and cross-cutting validation for US2. Preserve the existing endpoint and chart behavior throughout.
