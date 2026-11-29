---
description: "Implementation tasks for Overview and Journey Display Cleanup"
---

# Tasks: Overview and Journey Display Cleanup

**Input**: Design documents from `specs/014-overview-journey-cleanup/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, and `quickstart.md`

**Organization**: Tasks are grouped by the two independently testable user stories in `spec.md`. Tests are included because the project constitution requires testing for core behavior.

**Scope note**: This feature changes existing Nations League views. It does not create photo albums, import images, extract EXIF metadata, generate thumbnails, or add a database schema. Existing `matches` and `teams` tables already support the requested totals; no database migration is needed.

## Phase 1: Setup

**Purpose**: Verify the existing project foundation and keep infrastructure unchanged.

- [X] T001 Confirm existing test scripts, SQLite match/team schema, and browser fixture support the feature without dependency or migration changes in `package.json`, `backend/src/db/migrations/001-initial-schema.sql`, and `frontend/tests/performance/browserFixture.mjs`.

## Phase 2: Foundational

**Purpose**: Confirm shared prerequisites before implementing either story.

No new foundational code is required. The existing filtered Overview endpoint, archive tables, Journey details view, and test fixtures are sufficient. T001 verifies the current foundation.

## Phase 3: User Story 1 - View goals by team without filters (Priority: P1)

**Goal**: Show the full-tournament goal distribution without associating the shared tournament filter controls with the Goals by team chart; preserve filtering for other Overview content.

**Independent Test**: Apply and clear Overview filters and verify Goals by team continues to show the same all-team totals, while other filtered charts change according to the filters.

### Tests for User Story 1

- [X] T002 [P] [US1] Add service tests in `backend/tests/unit/overviewService.test.js` proving `teamGoals` totals are unchanged by league, group, matchday, and date filters while other aggregates remain filtered.
- [X] T003 [P] [US1] Add API integration coverage in `backend/tests/integration/overview.test.js` verifying a filtered Overview response keeps full-archive `teamGoals` but filters match totals and matchday breakdowns.
- [X] T004 [P] [US1] Update `frontend/tests/performance/overviewVisualBrowser.mjs` to verify the shared filter form appears after the Goals by team chart and filtering does not change its totals.

### Implementation for User Story 1

- [X] T005 [US1] Change the `teamGoals` query in `backend/src/services/overviewService.js` to aggregate all completed matches with both scores present, independent of request filters; leave all other response aggregates filtered.
- [X] T006 [P] [US1] Update the `teamGoals` response description in `specs/001-nations-league-analytics/contracts/openapi.yaml` to state that the totals cover the full archive and are not narrowed by Overview filters.
- [X] T007 [US1] Move the shared filter heading and form below the Goals by team panel in `frontend/src/views/overview.js`, keeping its current fields and behavior for the other Overview charts.

**Checkpoint**: Run the US1 unit, integration, and browser tests. Confirm full-archive team totals are stable across filters and the other Overview charts still respond to them.

## Phase 4: User Story 2 - Read journey details without match identifiers (Priority: P1)

**Goal**: Remove bracketed match IDs from Journey details text without changing route data, ordering, distance labels, or internal map metadata.

**Independent Test**: Open journeys with multiple stops, including repeated venues and unavailable distances. Verify that no table stop label contains `[match <number>]` and all dates, venues, locations, and distance states remain.

### Tests for User Story 2

- [X] T008 [P] [US2] Add unit assertions in `frontend/tests/team-travel.test.js` that journey block and leg labels omit match IDs while preserving dates, venue/place names, unordered labels, and unavailable-distance messages.
- [X] T009 [P] [US2] Extend `frontend/tests/performance/venueTravelBrowser.mjs` to assert that all Journey details rows retain their existing content and none display a bracketed match ID.

### Implementation for User Story 2

- [X] T010 [US2] Remove the bracketed match ID suffix from human-readable block labels in `frontend/src/utils/teamTravel.js`, preserving `matchId` in the internal `stops` data and leaving journey leg calculations unchanged.

**Checkpoint**: Run the US2 unit and browser tests. Confirm route rows and distances are unchanged and displayed labels contain no match ID token.

## Phase 5: Polish and Cross-Cutting Validation

**Purpose**: Document visible behavior and validate the full feature.

- [X] T011 Update the Overview and Venues behavior descriptions in `README.md` to explain that Goals by team shows overall totals and Journey details omits match ID labels.
- [X] T012 Run `npm test`, `npm run build`, and `npm run test:performance` from `package.json`; resolve regressions in the touched source, test, and contract files.

## Dependencies and Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: T001 verifies the existing runtime, schema, and browser test fixture.
- **Foundational (Phase 2)**: No additional code task is required; T001 confirms the existing shared infrastructure.
- **User Stories (Phases 3-4)**: Both stories can begin after T001 and are independent of each other.
- **Polish (Phase 5)**: T011 and T012 follow both story checkpoints; full validation depends on all implementation and documentation changes.

### User Story Dependencies

- **US1 (P1)**: Independent; it changes team-goal aggregate scope and Overview layout.
- **US2 (P1)**: Independent; it changes only journey display labels and does not depend on US1.

### Within Each User Story

- US1 tests T002-T004 precede service and view implementation. T005 and T007 address separate files and can proceed in parallel once their related tests are in place; T006 updates the separate API contract.
- US2 tests T008-T009 are independent and can proceed in parallel. T010 follows both tests and changes only the journey label formatter.
- T012 is the final cross-story validation task.

## Parallel Execution Examples

### User Story 1

```text
T002 backend/tests/unit/overviewService.test.js
T003 backend/tests/integration/overview.test.js
T004 frontend/tests/performance/overviewVisualBrowser.mjs
```

After the tests are in place:

```text
T005 backend/src/services/overviewService.js
T006 specs/001-nations-league-analytics/contracts/openapi.yaml
T007 frontend/src/views/overview.js
```

### User Story 2

```text
T008 frontend/tests/team-travel.test.js
T009 frontend/tests/performance/venueTravelBrowser.mjs
```

## Implementation Strategy

### MVP First

Deliver **User Story 1** first: keep the shared filter form for other charts, show Goals by team before that form, and make its values independent of filters. Validate its unit, API, and browser behavior before proceeding.

### Incremental Delivery

1. Complete T001.
2. Implement and independently validate US1.
3. Implement and independently validate US2.
4. Update README and run full validation.

### Task Format Validation

All implementation tasks use unchecked checkboxes, sequential IDs, explicit file paths, and story labels for story-phase tasks. `[P]` appears only where tasks work on separate files and do not depend on one another.
