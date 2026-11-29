# Tasks: Goals and Attempts Scatter Plot

**Input**: Design documents from `specs/019-goals-attempts-scatter/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [API contract](./contracts/api.md), [presentation contract](./contracts/presentation.md), [quickstart.md](./quickstart.md)

**Tests**: The specification's acceptance scenarios and success criteria require the checks below; the constitution also requires core and edge-case tests. Prepare story tests before implementation and verify new assertions fail for the intended missing behavior. Preserve relevant existing regressions.

**Organization**: Each P1 story is independently deliverable and testable using existing infrastructure; no new dependencies or database migration are planned.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Tasks at the same dependency checkpoint can run independently without editing the same files.
- **[Story]**: Story-specific tasks use `[US1]` or `[US2]`; setup and polish tasks have no story label.
- Paths are relative to the repository root.

## Phase 1: Setup

**Purpose**: Verify the existing project and browser-test prerequisites.

- [X] T001 Verify Node 24, installed packages from `package.json`, archive data, Chrome/Chromium discovery in `frontend/tests/performance/browserFixture.mjs` and production-build prerequisites in `specs/019-goals-attempts-scatter/quickstart.md`; install packages only if validation reports they are missing.

## Phase 2: Foundational

**Purpose**: Identify shared blocking prerequisites.

No new foundational implementation is required: existing team statistics, completed matches, API infrastructure and browser fixtures serve both stories. Complete T001 before story validation.

## Phase 3: User Story 1 - Compare team goals and attempts (Priority: P1) — MVP

**Goal**: Show an accessible tournament-wide scatter plot from the existing team-statistics snapshot, with exact coordinates, independently discoverable overlapping teams and isolated loading/error behavior.

**Independent Test**: Open Overview with known team-summary values; verify exact attempts/goals coordinates, discover both teams at a shared point via pointer, touch and keyboard, and check exclusions and independent error/empty states at desktop and 390px.

### Tests for User Story 1

- [X] T002 [P] [US1] Extend `backend/tests/unit/overviewService.test.js` with source-row and candidate-population cases for valid zeros, shared coordinates, missing statistics rows, null/nonnumeric/non-finite/negative values, empty data, deterministic ordering and exact excluded-team counts; verify match-filter changes cannot change snapshot totals.
- [X] T003 [P] [US1] Extend `backend/tests/integration/overview.test.js` to assert the exact `GET /api/v1/overview/team-attempts-goals` response in `specs/019-goals-attempts-scatter/contracts/api.md`, including no eligible teams, real exclusion counts, unknown-query validation, unavailable database error and unchanged existing Overview behavior.
- [X] T004 [P] [US1] Extend `frontend/tests/overview.test.js` with one exact point per eligible team, zero-only/single-point ranges, duplicate-coordinate grouping without jitter or dropped teams, and empty snapshot/exclusion cases using the contract in `specs/019-goals-attempts-scatter/data-model.md`.
- [X] T005 [P] [US1] Add `frontend/tests/performance/teamAttemptsGoalsBrowser.mjs` with controlled snapshot responses and actual SVG-coordinate checks for all eligible points, including zeros and overlapping teams; verify axes, scope and excluded count, pointer hover, touch/click, keyboard focus/activation and accessible names/details, desktop/390px readability and no page overflow, and independent loading/empty/error, navigation and delayed-response behavior without disturbing existing Overview charts.

### Implementation for User Story 1

- [X] T006 [P] [US1] Add the unfiltered team-summary query and validation in `backend/src/services/overviewService.js`: “One `teams` identity (`teamId`, `teamName`, `teamCode`) may have one `team_statistics` row.” and “A value is valid only when it is a finite numeric value greater than or equal to zero; zero is valid.”; left-join all teams, exclude/count missing rows, nulls, nonnumeric, non-finite and negative values once per team, preserve exact same-row totals and return deterministic team-name/ID order.
- [X] T007 [US1] Expose `GET /api/v1/overview/team-attempts-goals` with the exact envelope, scope, query validation and explicit error behavior from `specs/019-goals-attempts-scatter/contracts/api.md` in `backend/src/api/routes/index.js`, and add its frontend request helper in `frontend/src/api/overview.js` without changing the existing Overview response.
- [X] T008 [P] [US1] Derive the scatter presentation model in `frontend/src/utils/overview.js` from the API contract: “Each eligible point contains team identity, `attempts` (x) and `goals` (y), preserving exact values.” and “A coordinate group contains all points whose exact attempts and goals are equal.”; preserve one point per team, group without displacement and provide safe zero-based nonzero axis ranges.
- [X] T009 [US1] Create `frontend/src/components/teamAttemptsGoalsScatter.js` to draw one SVG point per eligible team at exact coordinates and one focusable target per shared coordinate with group count; provide labeled axes, visible exact team details on hover, focus, keyboard activation and touch/click, accessible names/meaning without color dependence, safe boundaries, responsive sizing and cleanup.
- [X] T010 [US1] Add scoped responsive plot, detail, focus and interaction styling in `frontend/src/styles/main.css` so axes, markers and details remain readable and operable without page-level overflow at desktop and 390px.
- [X] T011 [US1] Integrate the independent snapshot request, scope and exclusion notice, plot renderer and distinct loading/ready/empty/error states in `frontend/src/views/overview.js`; clear points/details on reload, failure and disposal, ignore stale responses and isolate failures in either direction from existing Overview panels.
- [X] T012 [US1] Document the new endpoint's exact success, validation and error contract in `specs/001-nations-league-analytics/contracts/openapi.yaml` while preserving existing Overview and team-result APIs.
- [X] T013 [US1] Register `frontend/tests/performance/teamAttemptsGoalsBrowser.mjs` in the existing `test:performance` script in `package.json` without removing suites or changing thresholds.

**Checkpoint**: US1 is independently usable and verifiable without changing Venues result controls.

## Phase 4: User Story 2 - See all home and away results without filters (Priority: P1)

**Goal**: Automatically show each selected country's complete home and away results without the result-filter interface while preserving existing venue insights and public filter APIs.

**Independent Test**: Select, switch and clear countries with completed matches across several matchdays and missing group/matchday data; verify unrestricted home/away counts and accessible descriptions, no filter UI, and no stale or upcoming results.

### Tests for User Story 2

- [X] T014 [P] [US2] Update `frontend/tests/performance/teamComparisonResultsBrowser.mjs` to replace result-filter UI cases with exact unrestricted counts across groups and matchdays, including unknown group/day, upcoming exclusion, unknown-only and empty roles; retain in-doughnut geometry, count, accessibility and interaction checks.
- [X] T015 [P] [US2] Update `frontend/tests/performance/combinedAnalyticsBrowser.mjs` to verify one unfiltered results request and exact current-country role counts after country changes, absence of result-filter controls/messages, and unchanged map, journey and group-chart independence.
- [X] T016 [P] [US2] Update `frontend/tests/performance/venueResultsBrowser.mjs` for unfiltered result loading, rapid country switching, clearing, delayed responses, result errors and navigation; assert stale counts and descriptions disappear, while retaining independent venue-insight and country-picker checks.
- [X] T017 [P] [US2] Update `frontend/tests/performance/overviewVisualBrowser.mjs` and `frontend/tests/performance/venueGroupGoalsBrowser.mjs` to remove assumptions about the deleted result filter while preserving Overview chart, group-goal, country-change, error and navigation assertions.
- [X] T018 [P] [US2] Update `frontend/tests/performance/dashboardBrowserPerformance.mjs` to retain the three-second initial-render threshold and measure selected-country unrestricted result updates under one second instead of the removed UI-filter interaction; retain backend filtered-API performance coverage.

### Implementation for User Story 2

- [X] T019 [US2] Simplify `frontend/src/views/team-comparison.js` to remove the Team result filters heading, controls, messages, option fetch and persisted filter state; “Country selection requests all `FINISHED` matches in which the team is home or away, with no league, group, matchday or date restriction. Unknown group and matchday do not exclude matches.” Send one unfiltered results request per selection, update filter-specific empty wording, retain role overlays, accessible exact counts, selection/loading/empty/unknown/error states and stale-response cleanup, and preserve existing server-side filtered APIs and shared helpers.

**Checkpoint**: US2 is independently usable and testable without the scatter plot; map, journey and group charts retain their existing behavior.

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Document and verify both stories together.

- [X] T020 [P] Update `README.md` to describe the snapshot-based attempts/goals plot, coincident-point access and excluded values, plus unrestricted all-group/all-matchday Venues results without filter controls.
- [X] T021 Run the focused Node tests, production build and all affected browser files including the new scatter file in `specs/019-goals-attempts-scatter/quickstart.md`; fix feature-caused regressions and report unavailable checks explicitly.
- [X] T022 Run `npm test` and `npm run test:performance` from `package.json` because Overview, Venues and shared browser regressions are affected; preserve the stated performance thresholds and fix feature-caused failures.
- [X] T023 Perform and report the desktop and 390px manual/assistive scenarios in `specs/019-goals-attempts-scatter/quickstart.md`, including shared-coordinate pointer/touch/keyboard access, exact values, scope, exclusion and error/empty states, unrestricted results and accessibility-tree content.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup**: T001 precedes test execution; no new foundation is required.
- **US1 tests**: T002–T005 edit distinct files and can be prepared in parallel after T001. T006 and T008 can proceed independently after test preparation; T007 follows T006. T009 follows T008, T010 follows T009's markup, and T011 follows T007–T010. T012 follows the endpoint contract decision and T013 follows T005.
- **US2 tests**: T014–T018 edit separate files and can be prepared in parallel after T001. T019 follows their preparation.
- **Polish**: T020 follows both stories' behavior decisions and may be prepared independently of validation. T021 follows both stories and T013; T022 follows T021; T023 follows a runnable build.

### User Story Dependencies

```text
T001: existing project and browser prerequisites
  ├── US1: T002–T005 tests → T006/T008 data and model → T007/T009/T010 → T011; T012/T013 documentation and registration
  └── US2: T014–T018 tests → T019 unrestricted result view
  └── T020 documentation → T021 focused checks → T022 regression suites → T023 manual/assistive checks
```

US1 and US2 have no feature dependency; their test files are separated to avoid conflicting edits. Serialize any later work touching the same file.

### Parallel Opportunities

- Prepare T002, T003, T004 and T005 independently; T006 and T008 can then be implemented in separate files.
- Prepare T014–T018 independently; the US1 scatter browser file is separate from the US2 Overview regression file.
- US1 and US2 can be implemented independently after setup if file ownership is kept separate.

## Parallel Examples per User Story

- **US1**: Prepare service/API assertions in T002–T003 while preparing presentation model and scatter browser assertions in T004–T005.
- **US2**: Prepare unrestricted role and lifecycle tests in T014–T016 while adapting existing Overview, group-goal and performance tests in T017–T018.

## Implementation Strategy

### MVP First

1. Verify prerequisites in T001; no new foundation is required.
2. Complete US1 tests, endpoint, scatter model/rendering and independent lifecycle.
3. Validate US1 independently, including shared coordinates and 390px access; then complete US2 for the full request.

### Incremental Delivery

1. Deliver the independently accessible attempts/goals scatter plot and its isolated data lifecycle.
2. Deliver unrestricted Venues results without filter controls while retaining public filter APIs and other venue insights.
3. Update documentation and run focused, full regression, performance and manual/assistive checks.

## Notes

- Do not add a dependency, migration, player scatter, new filter or changes to unrelated chart behavior.
- Preserve test coverage when replacing obsolete filter assertions; check actual current result values and lifecycle, not only the absence of controls.
- Keep each story independently runnable; no implementation work is performed by this task-generation command.

## Phase 6: Convergence

- [X] T024 [US1] Make pointer and touch access in `frontend/src/components/teamAttemptsGoalsScatter.js` expose every team when distinct valid values project to the same SVG position, without changing their source coordinates or exact details; add a browser regression in `frontend/tests/performance/teamAttemptsGoalsBrowser.mjs` using 0 and 1e-20 attempts with a separate maximum and verify both teams remain discoverable per FR-003 and SC-002 (partial).
- [X] T025 [US1] Keep all axis labels and numeric tick values within the visible plot at desktop and 390px, including the rotated Goals label and large valid totals, in `frontend/src/components/teamAttemptsGoalsScatter.js` and `frontend/src/styles/main.css`; add bounding-box and readability assertions in `frontend/tests/performance/teamAttemptsGoalsBrowser.mjs` per FR-006 and SC-005 (partial).
- [X] T026 [US2] Ensure a completed match with an unknown `result` is included in the unknown count even when scores are present, while preserving the documented filtered API compatibility, in `backend/src/services/teamHomeAwayService.js`; add focused service and unrestricted Venues browser regressions in `backend/tests/unit/teamHomeAwayService.test.js` and `frontend/tests/performance/teamComparisonResultsBrowser.mjs` per FR-010 and the unknown-result edge case (partial).
- [X] T027 [US1] Extend `frontend/tests/performance/teamAttemptsGoalsBrowser.mjs` to independently verify that keyboard focus and Enter/Space activation replace prior details with the correct single and shared-coordinate team names and values, rather than relying on details left by hover per T005 and SC-002 (partial).
