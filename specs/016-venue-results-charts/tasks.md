# Tasks: Venue Results Charts and Simplified Filters

**Input**: Design documents from `specs/016-venue-results-charts/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: The project constitution requires tests for core functionality and edge cases. Add focused tests for the specified user journeys and preserve existing relevant regressions.

**Organization**: Tasks are grouped by user story. This feature supersedes the overlapping 015 plan and does not require implementing it first.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel with other marked tasks once their stated prerequisites are complete; tasks that edit the same file are not concurrent.
- **[Story]**: Maps the task to its user story in the specification.
- Paths are repository-relative.

## Phase 1: Setup

**Purpose**: Verify the existing project and validation setup; no new dependencies or project scaffolding are planned.

- [X] T001 Verify Node 24, installed dependencies and the Chrome/Chromium prerequisite described in `README.md` and `specs/016-venue-results-charts/quickstart.md`; install dependencies only if validation reports they are missing.

## Phase 2: Foundational

**Purpose**: Identify shared prerequisites for the stories.

The existing country picker, rankings, result endpoint, chart factory and filter form provide the foundation; no additional foundational implementation task is required.

## Phase 3: User Story 1 - Select a country once in Venues (Priority: P1) MVP

**Goal**: Move both role charts into Venues and use its existing country picker without a second country selector.

**Independent Test**: Select, change, edit and clear a country in Venues; verify both roles follow that selection, previous values disappear, other venue insights remain usable, and Overview no longer contains the result section or its selector.

### Tests for User Story 1

- [X] T002 [P] [US1] Add browser scenarios in `frontend/tests/performance/venueResultsBrowser.mjs` for initial prompt, one picker, selecting and switching countries, input editing, clear selection, and absence of the result section from Overview.
- [X] T003 [P] [US1] Extend `frontend/tests/performance/venueGroupGoalsBrowser.mjs` to verify existing group-goal and venue insights still follow the shared selected country when result charts are present; retain existing selection and delayed-response checks.

### Implementation for User Story 1

- [X] T004 [US1] Adapt `frontend/src/views/team-comparison.js` into a Venues-owned result renderer with a synchronous selected-team update and cleanup interface; remove its independent team selector and team-list request, start unselected, use `teamId` from the picker, and clear charts and values immediately on selection changes.
- [X] T005 [US1] Integrate the result renderer in `frontend/src/views/venues.js` using the existing rankings and country-picker callback; pass the selected team or `null`, preserve existing map/travel/history/group-goal behavior, and clean up on abort or navigation.
- [X] T006 [US1] Remove the embedded comparison host, imports and cleanup from `frontend/src/views/overview.js` while preserving all remaining overview content.
- [X] T007 [US1] In `frontend/src/views/team-comparison.js`, invalidate requests on country selection, editing, clearing and disposal; show result-specific errors, prevent older responses from restoring stale results, and leave unrelated venue insights usable.

**Checkpoint**: The relocated charts respond to exactly one country selection and remain correct across switches and navigation.

## Phase 4: User Story 2 - Filter home and away results without league or dates (Priority: P1)

**Goal**: Filter the selected country's results by optional group and matchday only, without affecting other insights.

**Independent Test**: Select a country and apply a group, then a group plus matchday; compare both roles with eligible completed matches. Switch countries, clear filters and verify the country and other venue insights remain unchanged.

### Tests for User Story 2

- [X] T008 [P] [US2] Extend `backend/tests/integration/teamHomeAway.test.js` with group-only and group-plus-matchday requests for finished matches across dates, including a nonmatching group and unchanged existing query compatibility.
- [X] T009 [P] [US2] Update `frontend/tests/performance/combinedAnalyticsBrowser.mjs` to verify group and matchday controls, absence of league/date controls, filter apply/clear, retained applied filters after country switches, no request before country selection, and isolation from map, journey and group charts.

### Implementation for User Story 2

- [X] T010 [US2] Configure `frontend/src/views/team-comparison.js` with group names from the existing Venues rankings and the shared filter form for only `group` and `matchday`; enforce the existing constraints verbatim: `Optional exact selected group; empty means all groups`, `Optional positive integer, normalized by the existing filter form`, and `Active picker team ID; required for a results request`.
- [X] T011 [US2] Implement applied-scope transitions in `frontend/src/views/team-comparison.js`: applying replaces group/matchday, unsubmitted edits do not apply, clearing resets both without changing country, country changes retain applied filters, and applying without a country records scope without a team request; send no league or date restrictions.

**Checkpoint**: Group-only and group-plus-matchday result counts match the selected country's completed matches across dates without changing other views.

## Phase 5: User Story 3 - Read exact result counts with the charts (Priority: P1)

**Goal**: Make all role totals and outcome counts visible and accessible beside the charts without a standalone results table.

**Independent Test**: For normal, empty, partially unknown and all-unknown results, compare each role's total and four counts with eligible matches; verify explicit zeros, accessible labels and no standalone table.

### Tests for User Story 3

- [X] T012 [P] [US3] Extend `frontend/tests/team-comparison.test.js` to cover ready, empty, partially unknown and all-unknown roles; verify `unknown` is `matchesPlayed - wins - draws - losses` and all outcomes sum to the role total.
- [X] T013 [P] [US3] Update `frontend/tests/performance/teamComparisonResultsBrowser.mjs` to select a country in Venues and assert both role totals and four labeled counts including zeros and unknown, absence of a separate table, accurate chart descriptions, keyboard/assistive-technology access, and empty/all-unknown states.

### Implementation for User Story 3

- [X] T014 [US3] Replace the standalone table in `frontend/src/views/team-comparison.js` with a visible semantic total and labeled wins/draws/losses/unknown key adjacent to each role chart; populate counts in ready, empty and all-unknown states and remove chart descriptions that refer to the table.
- [X] T015 [US3] Preserve the role invariants in `frontend/src/utils/teamComparison.js`: `matchesPlayed` is `Nonnegative number of completed matches in that role`, wins/draws/losses are `Nonnegative classified result counts`, and unknown is `matchesPlayed - wins - draws - losses`, `nonnegative for valid source data`; reuse the existing calculation rather than duplicating it.
- [X] T016 [US3] Adjust `frontend/src/styles/main.css` only as needed so role summaries and charts remain readable at desktop and 390px mobile widths without horizontal page overflow.

**Checkpoint**: Each role exposes all five exact values, including zeros and unknowns, with no separate results table.

## Phase 6: User Story 4 - View the overview without tournament filters (Priority: P1)

**Goal**: Remove Overview tournament controls and show unfiltered tournament data in its remaining charts and summary.

**Independent Test**: Open Overview, compare its charts and summary with overall tournament data, verify no tournament controls, then change country and result filters in Venues and verify Overview remains overall.

### Tests for User Story 4

- [X] T017 [P] [US4] Update `frontend/tests/performance/overviewVisualBrowser.mjs` to assert no tournament form or moved result section, unfiltered chart/summary values, unchanged overview after venue interactions, and existing mobile, error and chart-visibility behavior.
- [X] T018 [P] [US4] Update `frontend/tests/performance/goalsTrendBrowser.mjs` to exercise overall matchday goals, incomplete scores, empty/error states and cleanup on navigation without the removed overview filter form; preserve meaningful chart-value and accessibility assertions.

### Implementation for User Story 4

- [X] T019 [US4] Remove the tournament filter heading/form and filter-only standings lookup from `frontend/src/views/overview.js`; fetch overall data without parameters and preserve current loading, error, abort and chart cleanup behavior.

**Checkpoint**: Overview shows only overall tournament data and remains independent of Venues selections.

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Update directly affected documentation and regression checks, then validate the completed feature.

- [X] T020 [P] Update `README.md` to describe the unfiltered Overview and Venues' shared-country result charts, group/matchday controls, exact counts and unchanged other venue insights.
- [X] T021 [P] Adapt `frontend/tests/performance/dashboardBrowserPerformance.mjs` to measure an available team-result filtering flow instead of the removed Overview filter while preserving the existing initial-render and filter latency thresholds.
- [X] T022 Review `frontend/tests/performance/calendarHeatmapBrowser.mjs` for references to the removed Overview form; update only applicable assertions if its separate calendar feature is present or the test is maintained, without implementing unrelated calendar functionality.
- [X] T023 Verify result-loading failure, delayed country/filter responses, clearing during pending requests, navigation cleanup, keyboard access and 390px layout through the relevant browser cases in `frontend/tests/performance/venueResultsBrowser.mjs` and `frontend/tests/performance/teamComparisonResultsBrowser.mjs`; add focused missing cases before running them.
- [X] T024 Run the targeted unit/integration tests, production build and browser tests in `specs/016-venue-results-charts/quickstart.md`, including `frontend/tests/performance/venueResultsBrowser.mjs`; resolve regressions caused by this feature and report any unavailable browser or baseline failures explicitly.
- [X] T025 Perform the manual scenarios and usability check in `specs/016-venue-results-charts/quickstart.md`; measure the SC-006 90% first-attempt criterion with participants when available and report it as unverified rather than claiming success if no usability participants are available.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup**: T001 precedes validation; existing infrastructure requires no new foundation.
- **US1**: T002 and T003 can be prepared independently; T004 precedes T005 and T007. T006 removes the old location and may be implemented independently of T004/T005, but coordinate integration before validating US1.
- **US2**: T008 and T009 can be prepared independently. T010 and T011 depend on the result lifecycle established by US1 and must be applied sequentially to the same file.
- **US3**: T012 and T013 can be prepared independently. T014 depends on the US1 result renderer and should follow T011 because both change the same file; T015 verifies the existing model contract and T016 adjusts layout if needed.
- **US4**: T017 and T018 can be prepared independently. T019 follows T006 because both edit `overview.js`; it does not depend on result-count rendering.
- **Polish**: T020 and T021 can run independently after the relevant behavior exists. T023 follows result implementation; T024 follows all changed tests and implementation; T025 follows a runnable build.

### User Story Dependencies

```text
US1 (shared picker + relocation) ──> US2 (result filters) ──> US3 (exact accessible counts)
           └───────────────────────────────────────────────> US4 (overall overview; shared file ordering)
All implemented stories ──> cross-cutting validation
```

US2 and US3 build on the common result renderer, but each has its own independent acceptance checks. US4's behavior is otherwise independent and can be validated on its own after its Overview edits.

### Parallel Opportunities

- **US1**: T002 and T003 touch different browser test files.
- **US2**: T008 and T009 touch different backend and browser test files.
- **US3**: T012 and T013 touch different unit and browser test files.
- **US4**: T017 and T018 touch different browser test files.
- **Polish**: T020 and T021 touch independent documentation and performance test files.
- Do not parallelize edits to `frontend/src/views/team-comparison.js` or `frontend/src/views/overview.js` across phases.

## Parallel Examples per User Story

- **US1**: Write T002's picker/result browser checks alongside T003's venue group-insight regression checks.
- **US2**: Write T008's group-only endpoint checks alongside T009's result-filter UI checks.
- **US3**: Write T012's role-model tests alongside T013's visible/accessibility tests.
- **US4**: Adapt T017's overview rendering checks alongside T018's matchday goal-chart checks.

## Implementation Strategy

### MVP First

1. Complete T001 and US1, then validate its independent test: one Venues picker controls both relocated role charts and clears old values.
2. US1 is the smallest placement/selection MVP; it is not the complete requested feature until US2, US3 and US4 are also delivered.

### Incremental Delivery

1. Complete US2's result filters and validate group/matchday scope and independence.
2. Complete US3's accessible exact counts and validate normal, empty and unknown outcomes.
3. Complete US4's unfiltered Overview and validate its independence from Venues.
4. Finish cross-cutting documentation, regression coverage and quickstart validation.

## Notes

- Preserve unrelated work and existing map markers, group goals, travel, API parameters and error behavior.
- Add focused tests before or alongside implementation; existing API tests for already-supported behavior may pass before the UI change.
- A successful automated run does not by itself establish the participant-based SC-006 usability rate.
- Interactive browser inspection covered the Overview and Venues country, group and result display; remaining edge cases were exercised by browser tests. SC-006 remains unverified because no usability participants were available.
