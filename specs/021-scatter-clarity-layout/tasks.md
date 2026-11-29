# Tasks: Scatter Plot Clarity and Layout

**Input**: [spec](./spec.md), [plan](./plan.md), [research](./research.md), [model](./data-model.md), [contract](./contracts/presentation.md), [quickstart](./quickstart.md)

**Tests**: Acceptance scenarios require focused browser tests, prepared before implementation.

## Phase 1: Setup

- [X] T001 Verify Node 24, dependencies and browser fixture prerequisites in `package.json` and `frontend/tests/performance/browserFixture.mjs`.

## Phase 2: Foundational

Existing data, UI and test infrastructure require no new foundation.

## Phase 3: User Story 1 - Read a clearer team scatter plot (P1)

**Goal**: Place the plot last and distinguish shared positions by color and a non-color cue, retaining exact data and access.

**Independent Test**: Check panel order, single/shared/projected-coincident and distinct markers, accessible exact details and legend using pointer, keyboard and touch on desktop and mobile.

### Tests

- [X] T002 [US1] Extend `frontend/tests/performance/teamAttemptsGoalsBrowser.mjs` to assert final panel order, one marker per position, distinct single/shared color and outline, readable legend, no adjacent count, exact values and interactions for two and three shared teams, projected coincidences and nearby distinct points; run new assertions before implementation.

### Implementation

- [X] T003 [P] [US1] Move the scatter panel after other Overview panels in `frontend/src/views/overview.js`, keeping its independent lifecycle.
- [X] T004 [US1] Replace numeric shared counts with one distinguishable circle per projected position, accessible target descriptions and a visible explanation in `frontend/src/components/teamAttemptsGoalsScatter.js`, preserving exact values and interaction.
- [X] T005 [US1] Style the legend and single/shared markers with distinguishable color, outline and size at desktop and mobile widths in `frontend/src/styles/main.css`.

## Phase 4: User Story 2 - Remove redundant home-and-away text (P1)

**Goal**: Remove only the two identified sentences while preserving result and operational states.

**Independent Test**: Inspect initial, selected and cleared Venues states and loading/error behavior.

### Tests

- [X] T006 [US2] Update `frontend/tests/performance/venueResultsBrowser.mjs` for absent sentences in initial, selected and cleared states, retaining exact result, loading/error and delayed-response checks; verify the new assertions fail before implementation.

### Implementation

- [X] T007 [US2] Remove the two sentences in `frontend/src/views/team-comparison.js` while retaining the heading, empty selection, loading, result and error states.

## Phase 5: Polish & Validation

- [X] T008 Update the marker meaning and interaction in `README.md`.
- [X] T009 Run the production build and focused browser checks in `specs/021-scatter-clarity-layout/quickstart.md`, plus relevant existing regression suites; fix change-related failures.

## Dependencies & Execution Order

T001 precedes both stories. T002 precedes T003–T005; T004 and T005 are coordinated. T006 precedes T007. The stories affect separate files and can be implemented independently after their tests. T008 and T009 follow both stories.

## Parallel Opportunities

T002 and T006 touch separate tests; after preparation, T003 and T007 touch separate views. T004 and T005 must agree on marker classes.

## Implementation Strategy

Implement and validate each P1 story independently; together they form the full requested MVP. Preserve the existing API and data model.

## Phase 6: Convergence

- [X] T010 [US1] Extend `frontend/tests/performance/teamAttemptsGoalsBrowser.mjs` to assert each of three teams' exact attempts and goals after shared-position interactions and to inspect both nearby distinct positions and their exact values through pointer, touch and keyboard per T002 and SC-003 (partial).

## Phase 7: Convergence

- [ ] T011 [US1] Make every team discoverable by touch when three or more distinct plotted positions overlap closely, without moving or merging their source coordinates or losing exact values, in `frontend/src/components/teamAttemptsGoalsScatter.js`; add a 390px touch regression to `frontend/tests/performance/teamAttemptsGoalsBrowser.mjs` for attempts 19.98, 19.99 and 20 with 10 goals, verifying the middle team is reachable and each team's identity and exact values remain distinguishable per FR-005 and SC-003 (partial).
