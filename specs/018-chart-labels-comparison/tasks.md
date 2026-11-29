# Tasks: Chart Labels and Player Comparison Highlights

**Input**: Design documents from `specs/018-chart-labels-comparison/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [presentation.md](./contracts/presentation.md), [quickstart.md](./quickstart.md)

**Tests**: The constitution and plan require focused coverage for new behavior and important edge cases. Write the story tests before implementation, confirm the new assertions fail for the intended reason, and preserve existing regressions.

**Organization**: Each P1 user story is an independently testable increment. Both use the existing application; there are no new dependencies or backend changes.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Tasks at the same dependency checkpoint can run independently without editing the same files.
- **[Story]**: Story-specific tasks use `[US1]` or `[US2]`; setup and polish tasks have no story label.
- Paths are relative to the repository root.

## Phase 1: Setup

**Purpose**: Verify the existing project and browser-test prerequisites without adding dependencies.

- [X] T001 Verify Node 24, installed packages from `package.json`, archive data, Chrome/Chromium discovery in `frontend/tests/performance/browserFixture.mjs`, and production-build prerequisites in `specs/018-chart-labels-comparison/quickstart.md`; install packages only if validation reports they are missing.

## Phase 2: Foundational

**Purpose**: Identify shared prerequisites before either story.

No new foundational implementation is required: existing role result data, chart lifecycle, player comparison data and browser fixtures already serve both stories. Complete T001 before running either story's validation.

## Phase 3: User Story 1 - Read result counts on the diagrams (Priority: P1) — MVP

**Goal**: Show all four exact home/away outcome counts inside each rendered doughnut and preserve accessible, truthful fallback states.

**Independent Test**: Select a country with known home and away results, verify all four counts directly on both diagrams without hover and compare them to the applied scope; test empty/unknown-only roles and desktop/390px layout.

### Tests for User Story 1

- [X] T002 [P] [US1] Update `frontend/tests/performance/teamComparisonResultsBrowser.mjs` to assert the exact wins, draws, losses and unknown counts including zeros inside each rendered doughnut, no separate visible count list for a rendered chart, retained match totals, distinct `empty` and `unavailable` fallback explanations/counts, and an accessible country/role/count description; preserve existing filters and outcome-count checks.
- [X] T003 [P] [US1] Update `frontend/tests/performance/combinedAnalyticsBrowser.mjs` to verify in-chart counts after valid country and filter changes while retaining exact group/matchday, map, journey and group-chart independence assertions previously using the result count list.
- [X] T004 [P] [US1] Extend `frontend/tests/performance/venueResultsBrowser.mjs` with delayed result, selection-clear, error and navigation checks proving the in-chart labels and accessible descriptions cannot display stale country or scope values.
- [X] T005 [US1] Extend `frontend/tests/performance/teamComparisonResultsBrowser.mjs` with desktop and 390px checks for actual arc-centre/inner-radius alignment, overlay and individual-label containment and non-overlap with arcs/title/legend, no clipping or page overflow, and non-interference with chart interaction; exercise zero, small-segment, unknown and large-count fixtures.

### Implementation for User Story 1

- [X] T006 [P] [US1] Add an opt-in result-doughnut layout/geometry facility in `frontend/src/components/chartFactory.js` that exposes actual rendered arc centre and inner radius after layout and resize, supports an appropriately enlarged cutout, and preserves existing defaults and lifecycle for unrelated charts.
- [X] T007 [P] [US1] Add result-scoped responsive doughnut/overlay styling in `frontend/src/styles/main.css` so all four labeled counts are readable within the hole at desktop and 390px, remain non-overlapping for large counts, and do not intercept pointer interaction.
- [X] T008 [US1] Update `frontend/src/views/team-comparison.js` to render a geometry-aligned overlay for each `ready` role with `unknown = matchesPlayed - wins - draws - losses`, four exact counts including zero and visible match total; remove the separate visible list for rendered diagrams, preserve visible exact counts and distinct messages for `empty` and `unavailable`, retain accessible country/role/total/count descriptions without duplicate announcements, and clear overlay, descriptions, chart and counts on scope change, loading, failure and cleanup.

**Checkpoint**: US1 is independently usable; no player-comparison changes are needed to demonstrate its exact, accessible and responsive counts.

## Phase 4: User Story 2 - Identify larger player statistics (Priority: P1)

**Goal**: Highlight the uniquely larger displayed player statistic in both comparison tables without relying on color alone.

**Independent Test**: Compare two players with greater, equal, unavailable and rounding-tied values, then verify both tables' marked cells, original values and accessible indications.

### Tests for User Story 2

- [X] T009 [P] [US2] Extend `frontend/tests/player-comparison.test.js` with numeric winner cases for both players and both tables, zero, true and equal-after-rounding ties, one-sided null/undefined/nonnumeric/non-finite values, grouped large numbers and positive/negative half-rounding boundaries; retain existing chart and formatted-cell assertions.
- [X] T010 [P] [US2] Add `frontend/tests/performance/playerComparisonBrowser.mjs` using the existing browser fixture and controlled comparison data to verify both tables' pale-green uniquely greater cell, unmarked ties/unavailable values, unchanged displayed values, visible non-color marker and accessible meaning, no page overflow at desktop/390px, and correct clearing on player changes, delayed responses and errors.

### Implementation for User Story 2

- [X] T011 [US2] Update `frontend/src/utils/playerComparison.js` to derive separate winner metadata for percentile and original rows: `Percentile-table comparable value is the same one-decimal number shown in that table`, `Original-table comparable value is the same number shown by the original-value formatter (at most two decimals)`, `A finite numeric zero is valid; null, undefined, nonnumeric or non-finite values are unavailable`, and `neither if either side is unavailable or displayed numbers tie; otherwise the side with the numerically larger displayed value`; use formatter-consistent rounding without parsing composite or locale-grouped cell text, and preserve existing formatted output and radar data.
- [X] T012 [US2] Update `frontend/src/views/player-comparison.js` to apply the shared winner metadata to each row of both existing player tables only, adding a visible non-color marker and an accessible greater-value indication without changing displayed statistics or labels; preserve table headers, radar data, selection behavior and request-version/clear/error lifecycle, and leave unrelated chart tables unchanged.
- [X] T013 [US2] Add scoped pale-green winning-cell and non-color-marker styles with readable contrast and responsive table behavior in `frontend/src/styles/main.css`; coordinate with T007 because both edit this file.

**Checkpoint**: US2 is independently usable; both tables reflect the current selected players and displayed precision without needing US1.

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Integrate browser coverage, document changed presentation and verify the feature.

- [X] T014 [P] Register `frontend/tests/performance/playerComparisonBrowser.mjs` in the existing `test:performance` script in `package.json` without altering its other suites or thresholds.
- [X] T015 [P] Update `README.md` to describe in-doughnut role counts, empty/unknown-only fallbacks, and the light-green/non-color larger-value indicators in both player tables.
- [X] T016 Run the focused Node tests, production build and four explicit browser files in `specs/018-chart-labels-comparison/quickstart.md`; run relevant existing shared-chart and performance checks if affected, fix feature-caused regressions, and report unavailable checks explicitly.
- [X] T017 Perform and report the desktop and 390px manual/assistive scenarios in `specs/018-chart-labels-comparison/quickstart.md`, including visible labels, geometry, color-independent indicators, current-scope updates and accessibility-tree content.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup**: T001 precedes test execution; no new dependencies or data setup are planned.
- **Foundation**: No implementation task; the existing shared infrastructure is the starting point.
- **US1**: T002–T004 edit separate files and can be prepared in parallel; T005 follows T002 because both edit `teamComparisonResultsBrowser.mjs`. T006 and T007 are independent after test preparation; T008 integrates their geometry and styling.
- **US2**: T009 and T010 edit separate files and can be prepared in parallel. T011 precedes T012 because the view consumes model winner metadata. T013 follows T007 if both stories are being implemented, because they share `main.css`; it may otherwise be implemented independently.
- **Polish**: T014 and T015 edit different files; T014 follows creation of T010's browser file. T016 follows both stories and T014; T017 follows a runnable build.

### User Story Dependencies

```text
T001: existing project and browser prerequisites
  ├── US1: T002–T005 tests → T006/T007 chart geometry and styling → T008 result integration
  └── US2: T009/T010 tests → T011 numeric model → T012 table integration → T013 styling
                    T007 ────────────────────────────────────────────────→ T013 (shared CSS coordination)
  └── T014/T015 integration and docs → T016/T017 verification
```

The stories require no shared feature behavior; the CSS dependency only prevents simultaneous edits to the same file.

### Parallel Opportunities

- Prepare T002, T003 and T004 in separate browser-test files; perform T005 after T002.
- Prepare T009 and T010 independently; T006 and T007 may proceed independently after US1 tests exist.
- US1 and US2 model/view work can proceed concurrently where file ownership permits; serialize T007 and T013 on `main.css`.
- T014 and T015 can run independently after their referenced files exist.

## Parallel Examples per User Story

- **US1**: Prepare role/geometry assertions in T002 while preparing filter/integration assertions in T003 and stale-response assertions in T004.
- **US2**: Prepare numeric precision/availability cases in T009 while preparing real-browser table/accessibility cases in T010.

## Implementation Strategy

### MVP First

1. Verify prerequisites in T001; no new foundation is required.
2. Complete US1 tests, result-doughnut geometry/styling and integration.
3. Validate US1 independently, including fallback states and 390px geometry; continue to US2 for the complete feature.

### Incremental Delivery

1. Deliver US1's exact, accessible diagram labels and preserve the existing result/filter behavior.
2. Deliver US2's table-specific comparison and accessible cell highlighting.
3. Register browser coverage, update documentation and run the prescribed automated and manual checks.

## Notes

- Do not alter source data, database schema, API contracts, player selectors, result filters or unrelated chart presentation.
- Preserve test coverage when replacing list-dependent assertions; test result values and lifecycle, not only CSS classes.
- Each task has a concrete path and each story has an independent verification checkpoint.

## Phase 6: Convergence

- [X] T018 Strengthen `frontend/tests/performance/teamComparisonResultsBrowser.mjs`, `frontend/tests/performance/combinedAnalyticsBrowser.mjs` and `frontend/tests/performance/venueResultsBrowser.mjs` to assert exact accessible country, role, total and outcome counts, absence of any separate visible count list for rendered diagrams, and current in-chart counts and descriptions after country/filter changes, delayed responses and errors per T002, T003 and T004 (partial).
- [X] T019 Extend `frontend/tests/performance/teamComparisonResultsBrowser.mjs` to compare overlay placement and containment against the actual Chart.js arc geometry independently of overlay metadata, verify no overlap with title or legend, and exercise chart interaction through the overlay at desktop and 390px per T005 (partial).
- [X] T020 Extend `frontend/tests/player-comparison.test.js` and `frontend/tests/performance/playerComparisonBrowser.mjs` to cover a greater displayed percentile for Player A and truly equal original values in both model and relevant table rendering per T009 and T010 (partial).
