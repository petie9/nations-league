# Tasks: Completed-Match Result Filters

**Input**: Design documents from `specs/017-completed-match-filters/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/result-filter-options.md](./contracts/result-filter-options.md), [quickstart.md](./quickstart.md)

**Tests**: The constitution requires tests for core functionality and important edge cases. Add focused tests and retain relevant existing regression coverage.

**Organization**: Tasks are grouped by user story after the shared facet foundation. Paths are relative to the repository root.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel with other marked tasks at the same dependency checkpoint; tasks editing the same file are not concurrent.
- **[Story]**: The user story supported by the task; setup, foundation and polish tasks have no story label.

## Phase 1: Setup

**Purpose**: Verify the existing project and validation prerequisites without adding dependencies.

- [X] T001 Verify the Node 24, installed dependencies, archive and Chrome/Chromium prerequisites described in `README.md` and `specs/017-completed-match-filters/quickstart.md`; install dependencies only if validation reports they are missing.

## Phase 2: Foundational

**Purpose**: Provide a complete team-scoped completed-match facet source and choice model shared by all stories.

### Tests for the foundation

- [X] T002 [P] Extend `backend/tests/integration/teamHomeAway.test.js` with contract tests for `GET /api/v1/teams/:teamId/result-filter-options`: exact distinct home/away finished pairs, unfinished exclusion, missing scores, duplicate and null dimensions including `(null, null)`, no matches, invalid/unknown team, unexpected query, unavailable database, and unchanged existing results behavior.
- [X] T003 [P] Add focused tests in `frontend/tests/result-filter-options.test.js` for distinct groups, numeric matchday ordering, dependent matchdays, null-group and null-matchday pairs, all-null versus empty facets, valid/invalid choices, and group-first then matchday reconciliation.

### Shared implementation

- [X] T004 [P] Add a read-only facet query in `backend/src/services/teamHomeAwayService.js` for distinct pairs from finished matches where either role matches the team, independent of filters or pagination; preserve the constraints `group_name may be null` and `matchday may be null or a positive integer`, and distinguish no rows from a `(null, null)` pair.
- [X] T005 [P] Create the shared pure choice/scope model in `frontend/src/utils/result-filter-options.js`: each facet is `{ groupName: string | null, matchday: integer | null }`, `Groups are distinct nonempty names`, `matchdays sort numerically`, null-group pairs contribute to All groups, and absent group/matchday mean unrestricted; validate choices and reconcile retained group before matchday.
- [X] T006 [P] Add the team facet request to `frontend/src/api/teams.js` using the existing request/error conventions and the contract in `specs/017-completed-match-filters/contracts/result-filter-options.md`.
- [X] T007 Wire `GET /api/v1/teams/:teamId/result-filter-options` in `backend/src/api/routes/index.js` to the facet service with `teamId is a positive integer for an existing team`, `No query parameters are accepted`, and the documented 400/404/503 error envelope; preserve the existing results endpoint.

**Checkpoint**: The API and model expose all eligible pairs without losing missing dimensions or admitting unfinished matches.

## Phase 3: User Story 1 - Select groups with completed matches (Priority: P1)

**Goal**: Show only groups where the selected country has a completed home or away match.

**Independent Test**: Select a country with known played and unplayed groups, compare choices with its completed matches, apply a played group, and verify both role counts.

### Tests for User Story 1

- [X] T008 [P] [US1] Update `frontend/tests/performance/combinedAnalyticsBrowser.mjs` with fixture-backed assertions for exact country-specific played groups, upcoming-only exclusion, All groups, and correct counts after applying a valid group.
- [X] T009 [P] [US1] Extend `frontend/tests/performance/venueGroupGoalsBrowser.mjs` to verify the shared picker still drives the result group choices and existing group charts for the same country, without introducing a second selector.

### Implementation for User Story 1

- [X] T010 [US1] Extend `frontend/src/components/filters.js` with result-specific dynamically replaceable group choices and control enablement while preserving defaults and behavior for existing non-result callers.
- [X] T011 [US1] In `frontend/src/views/team-comparison.js`, load the selected country's facets, populate played group choices plus All groups, prevent unavailable selections while loading or unselected, apply a valid group to both role results, and show the no-completed-matches state without treating `(null, null)` as empty.
- [X] T012 [US1] Update `frontend/src/views/venues.js` to keep its existing country-picker callback as the sole source of the result team and remove obsolete standings-derived result-group options; preserve map, journey and group-chart behavior.

**Checkpoint**: Country-scoped group selection is independently usable and excludes groups supported only by unfinished matches.

## Phase 4: User Story 2 - Select matchdays with completed matches (Priority: P1)

**Goal**: Limit matchdays to actual completed matches in the draft group scope while preserving explicit Apply semantics.

**Independent Test**: Select a country and group with a known subset of played matchdays, change groups, verify the choices and reset behavior, and apply a valid combination to compare both role totals.

### Tests for User Story 2

- [X] T013 [P] [US2] Extend `frontend/tests/performance/teamComparisonResultsBrowser.mjs` with fixture-backed matchday choice, both-role count, unknown-outcome, unknown-group/matchday, no-match, accessibility and invalid/tampered-choice checks.
- [X] T014 [P] [US2] Extend `frontend/tests/performance/combinedAnalyticsBrowser.mjs` to verify group-dependent matchdays, All groups across null-group rows, draft matchday reset on group change, visible applied scope, and unchanged results before Apply.

### Implementation for User Story 2

- [X] T015 [US2] Adapt `frontend/src/components/filters.js` to support an opt-in bounded matchday select with `All matchdays`, dynamically replaceable choices and draft-group change notification; retain the existing default numeric input for other callers and support keyboard/assistive use.
- [X] T016 [US2] Implement group-dependent matchday derivation, numeric ordering, and incompatible draft-matchday reset in `frontend/src/views/team-comparison.js`; keep draft edits separate from applied results and identify the applied scope whenever they differ.
- [X] T017 [US2] Validate both specific draft values against current facets before Apply in `frontend/src/views/team-comparison.js`, visibly reject tampered or unavailable selections, and send only the selected country and valid group/matchday scope to the unchanged results endpoint.

**Checkpoint**: No unplayed specific matchday can be selected or submitted, and both role counts match every applied valid scope.

## Phase 5: User Story 3 - Keep filter choices consistent when the country changes (Priority: P2)

**Goal**: Retain valid applied choices, communicate invalid resets, and prevent stale options or results after country changes.

**Independent Test**: Apply filters, switch among countries with overlapping and nonoverlapping scopes, clear/edit the picker, and verify retained/reset choices, notices, outputs and unaffected venue insights.

### Tests for User Story 3

- [X] T018 [P] [US3] Extend `frontend/tests/performance/venueResultsBrowser.mjs` with overlapping/nonoverlapping country fixtures, retained and reset scopes, reset notices, discarded drafts, picker edit/clear, facet errors, delayed facet/result responses, deferred reset and navigation cleanup.
- [X] T019 [P] [US3] Extend `frontend/tests/result-filter-options.test.js` with group-first reconciliation cases: invalid group with retained valid matchday, invalid group and matchday, valid group with invalid matchday, all-valid scope, and empty facets.

### Implementation for User Story 3

- [X] T020 [US3] In `frontend/src/views/team-comparison.js`, privately retain applied scope across a cleared picker, discard drafts on country change, reconcile group then matchday using current facets, sync controls, and announce each reset before loading new results.
- [X] T021 [US3] In `frontend/src/views/team-comparison.js`, immediately clear old choices, charts and counts on selection changes; independently invalidate facet and result requests on clear/change/disposal, show explicit facet-loading errors, prevent stale submissions and keep unrelated venue insights usable.
- [X] T022 [US3] Coordinate clear/reset behavior in `frontend/src/components/filters.js` and `frontend/src/views/team-comparison.js` so clearing applies both unrestricted values without clearing the country and any queued reset callback cannot restore stale state after selection changes or cleanup.

**Checkpoint**: Country transitions, loading failures and late responses cannot present another country's choices or results as current.

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Preserve directly affected regression checks, document the new behavior and validate the feature.

- [X] T023 [P] Update `README.md` to describe completed-match-only country/group/matchday choices, explicit Apply, reset behavior and unchanged unrelated venue insights.
- [X] T024 [P] Adapt `frontend/tests/performance/overviewVisualBrowser.mjs` to change a valid result filter instead of entering matchday `99`, preserving its Overview independence, mobile, error and chart-visibility assertions.
- [X] T025 [P] Adapt `frontend/tests/performance/dashboardBrowserPerformance.mjs` to measure a valid played-group filter for the selected country while retaining the existing initial-render and filter latency thresholds.
- [X] T026 [P] Review and update remaining directly affected assertions in `frontend/tests/performance/combinedAnalyticsBrowser.mjs` and `frontend/tests/performance/teamComparisonResultsBrowser.mjs` for bounded choices, preserving map, journey, group-chart and exact-count coverage.
- [X] T027 Run the targeted Node tests, production build and explicit browser tests in `specs/017-completed-match-filters/quickstart.md`, including `frontend/tests/result-filter-options.test.js`; fix feature-caused regressions and report unavailable browser or baseline failures explicitly.
- [X] T028 Perform the applicable manual and accessibility scenarios in `specs/017-completed-match-filters/quickstart.md`, including desktop and 390px mobile widths, and report any unavailable manual checks explicitly.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup**: T001 precedes validation; no new dependencies or scaffolding are planned.
- **Foundation**: T002 and T003 can be written independently before implementation. T004, T005 and T006 affect different files and can proceed in parallel after the tests are prepared; T007 depends on T004.
- **US1**: T008 and T009 can be prepared independently. T010 precedes T011; T012 integrates the country selection with the completed result component.
- **US2**: T013 and T014 can be prepared independently after US1. T015 precedes T016 and T017; T016 and T017 edit the same file sequentially.
- **US3**: T018 and T019 can be prepared independently after the earlier result-filter behavior exists. T020, T021 and T022 are sequential because they share result-component state.
- **Polish**: T023–T026 touch different files and can run in parallel after story implementation; T027 follows implementation and updated tests, and T028 follows a runnable build.

### User Story Dependencies

```text
Shared facets and choice model
    └── US1: country-specific groups
            └── US2: dependent matchdays and draft/apply scope
                    └── US3: country-transition reconciliation and race safety
                            └── cross-cutting validation
```

The stories build on one shared result component and are integrated sequentially to avoid conflicting edits. Each checkpoint has its own independent behavioral test; US1 is the smallest demonstrable increment, not the complete feature.

### Parallel Opportunities

- Foundation tests T002 and T003 are independent; T004, T005 and T006 touch separate implementation files.
- US1 tests T008 and T009, US2 tests T013 and T014, and US3 tests T018 and T019 each touch different files within their respective phase.
- Polish tasks T023–T026 use different files and follow the completed story edits.

## Parallel Examples per User Story

- **US1**: Prepare group-choice browser assertions in T008 while preparing shared-picker/group-chart regression assertions in T009.
- **US2**: Prepare result-count and invalid-choice assertions in T013 while preparing dependent-draft and applied-scope assertions in T014.
- **US3**: Prepare country-switch and race browser cases in T018 while preparing reconciliation model cases in T019.

## Implementation Strategy

### MVP First

1. Complete setup and shared facets/model foundation.
2. Complete US1 and validate that group choices and both role counts reflect the selected country's completed matches.
3. Demonstrate the group-filter increment; continue with US2 and US3 before calling the full feature complete.

### Incremental Delivery

1. Add US2's bounded matchday choices and draft/apply behavior; validate group/matchday combinations.
2. Add US3's retained/reset scopes, clear behavior and race/error safety; validate country transitions.
3. Finish documentation, updated regression checks, automated validation and manual accessibility checks.

## Notes

- Do not alter the archive, database schema, existing results API shape, or unrelated views.
- Preserve existing result counts and unknown-value semantics; a role can be empty even when the shared scope has a completed match.
- Tests that previously applied nonexistent matchday `99` or an unrelated group need suitable fixtures rather than removal of their original regression assertions.

## Phase 7: Convergence

- [X] T029 Add fixture-backed browser assertions for the exact completed-match group options of the selected country, including exclusion of a group played only by other countries, in `frontend/tests/performance/combinedAnalyticsBrowser.mjs` per T008 (partial).
- [X] T030 Add a fixture-backed browser scenario for a completed match with an unknown matchday, verifying available options and unfiltered and group-filtered role counts in `frontend/tests/performance/teamComparisonResultsBrowser.mjs` per T013 (partial).
