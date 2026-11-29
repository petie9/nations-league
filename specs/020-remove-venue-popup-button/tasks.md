# Tasks: Remove Redundant Venue Popup Button

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md), [contract](./contracts/venue-popup.md), [quickstart.md](./quickstart.md)

**Tests**: The specification requires verifiable pointer, touch, keyboard, shared-location and responsive behavior; write focused browser regression tests first.

## Phase 1: Setup

- [X] T001 Verify the existing Node, dependencies, build and browser fixture prerequisites in `package.json` and `frontend/tests/performance/browserFixture.mjs`.

## Phase 2: Foundational

No new foundation, data migration, API or dependency is required.

## Phase 3: User Story 1 - Open stadium details without a redundant action (P1)

**Goal**: Preserve automatic venue selection and popup information while removing its redundant action.

**Independent Test**: Select stadium markers and list entries, including shared locations and keyboard/touch, and verify correct automatic histories, popup information and absence of "View matches" on desktop and mobile.

### Tests

- [X] T002 [US1] Extend `frontend/tests/performance/venueWheelBrowser.mjs` with focused popup regressions for pointer, keyboard, touch, shared-location markers and list selection, preserved information/close control and 390px visibility; confirm the button-absence assertion fails before implementation.

### Implementation

- [X] T003 [P] [US1] Remove the "View matches" button and unused selection callback from popup construction in `frontend/src/views/venues.js`, preserving marker/list selection, existing data and lifecycle.
- [X] T004 [P] [US1] Update the popup row to its remaining two columns and remove unused button styles in `frontend/src/styles/main.css`, preserving responsive readability.

## Phase 4: Polish & Validation

- [X] T005 Build and run the relevant browser regressions and existing venue interactions as specified in `specs/020-remove-venue-popup-button/quickstart.md`; resolve change-related failures.

## Dependencies & Execution Order

- T001 precedes T002; T002 must fail on the removed button before T003/T004.
- T003 and T004 affect separate files and can proceed in parallel after T002.
- T005 follows T003 and T004. User Story 1 is the complete, independently testable MVP.

## Parallel Example: User Story 1

After T002, implement T003 in `frontend/src/views/venues.js` and T004 in `frontend/src/styles/main.css` independently, then validate them together with T005.

## Implementation Strategy

Verify prerequisites, write and run the failing regression, remove the redundant control and adjust its layout, then validate desktop/mobile interactions and existing map behavior.

## Phase 5: Convergence

- [ ] T006 [US1] Keep the entire venue popup, its text and close control visible and usable within the clipped map area on desktop and at 390px in `frontend/src/styles/main.css` and `frontend/src/views/venues.js` as needed; extend `frontend/tests/performance/venueWheelBrowser.mjs` to compare popup content and close-control bounds with the map's visible bounds using both real and shared-location fixtures per FR-003 and SC-004 (partial).
