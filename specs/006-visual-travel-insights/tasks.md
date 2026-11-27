---

description: "Implementation tasks for visual travel and tournament insights"
---

# Tasks: Visual travel and tournament insights

**Input**: Design documents from `specs/006-visual-travel-insights/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [analytics contract](./contracts/analytics.md)

**Tests**: The specification defines independently testable acceptance scenarios and measurable outcomes; the constitution requires tests for core functionality and edge cases. Write the focused tests before their implementations and verify the intended regressions fail first.

**Organization**: Tasks are grouped by independently verifiable user story. `[P]` marks tasks that can run concurrently once their stated prerequisites are complete, with separate files and no dependencies on each other.

## Phase 1: Setup

**Purpose**: Preserve the pre-change baseline before the presentation changes.

- [X] T001 Verify the existing unfiltered Albania baseline and its 53-word explanatory-prose count using `specs/006-visual-travel-insights/research.md` and `specs/006-visual-travel-insights/quickstart.md`; record a replacement baseline and corresponding 30% threshold if the source or fixture has changed before implementation.

---

## Phase 2: Foundational

**Purpose**: Confirm shared prerequisites for the stories.

No additional shared infrastructure is required: the existing match filters, travel service, country picker, map, chart factory and in-memory browser fixture are reused. After T001, story-specific data changes belong in their respective story phases; no migration or new dependency is planned.

**Checkpoint**: Baseline recorded and existing infrastructure available.

---

## Phase 3: User Story 1 - Explore a team's journey on the venue map (Priority: P1) 🎯 MVP

**Goal**: Move team travel from Overview to Venues, using its country picker and an accessible geographic journey visualization.

**Independent Test**: Select a country with at least three completed matches at known locations; compare ordered stops, leg distances and total to journey data, then switch and clear the selection without stale content.

### Tests for User Story 1

- [X] T002 [P] [US1] Extend `backend/tests/unit/teamTravelService.test.js` to cover serialized valid, unavailable and invalid coordinates while preserving journey ordering, completeness, zero-distance legs and totals rounded after summing raw distances.
- [X] T003 [P] [US1] Extend `backend/tests/integration/teamTravel.test.js` to assert additive stop coordinates and precision, null venues, existing unfiltered response fields and unchanged validation/error responses.
- [X] T004 [P] [US1] Extend `frontend/tests/team-travel.test.js` for map-ready ordered stops, known and unavailable legs, unordered blocks, repeated or overlapping legs and same-coordinate zero-distance legs without invented connections.
- [X] T005 [P] [US1] Add browser regressions in `frontend/tests/performance/venueTravelBrowser.mjs` for country selection, change and clearing, zero-length/overlapping legs, accessible exact values, tile failure, mobile layout, delayed travel responses and navigation during initial setup or loading.
- [X] T006 [P] [US1] Update `frontend/tests/performance/combinedAnalyticsBrowser.mjs` to assert travel is absent from Overview while preserving independent team/tournament filters and immediate chart cleanup with delayed initial team-result responses.

### Implementation for User Story 1

- [X] T007 [P] [US1] Extend non-null stop venues in `backend/src/services/teamTravelService.js` without changing existing travel semantics: `latitude` is \"Approximate host-city latitude in -90..90; null if unavailable or invalid.\"; `longitude` is \"Approximate host-city longitude in -180..180; null if unavailable or invalid.\"; `locationPrecision` is \"`approximate_city` only if both coordinates are valid; otherwise `unavailable` with both coordinates null.\" Preserve null venues, unfiltered completed-match scope, block/leg indices, completeness, spherical distances and existing errors.
- [X] T008 [P] [US1] Extend `frontend/src/utils/teamTravel.js` with a pure map-ready model using the travel contract: \"Known legs use the existing adjacent ordered singleton blocks; their coordinates must be present.\" and \"An unavailable leg, including a self-leg representing an unordered block, has no geographic connection.\" Preserve located unordered stops without inventing their order, and identify individually selectable zero-distance and overlapping legs.
- [X] T009 [US1] Adapt `frontend/src/components/teamTravel.js` to provide a compact team/total/completeness summary, estimate caveat, keyboard-operable numbered leg selection, selected-leg distance and progressively disclosed accessible stop/date/leg/reason details; retain unavailable and partial states without color-only meaning.
- [X] T010 [US1] Integrate the existing country picker, team travel client and a dedicated noninteractive Leaflet journey layer in `frontend/src/views/venues.js`: show and fit known stops/legs, keep zero and overlapping legs individually identifiable, and guard initial setup and travel requests with immediate abort cleanup and selection versions; clear stale state on change, input editing, clear, failure and navigation while preserving venue markers, history, group chart, wheel controls and tile-failure details.
- [X] T011 [US1] Remove Overview travel fetching, rendering and its lifecycle state from `frontend/src/views/team-comparison.js` while retaining the team selector, independent filters and home/away analysis.
- [X] T012 [US1] Remove the relocated travel reference from the Overview introduction in `frontend/src/views/overview.js` without changing tournament results, totals, filters or their cleanup.
- [X] T013 [US1] Style the selected-country map overlay and compact travel controls/details for desktop and mobile in `frontend/src/styles/main.css`, maintaining leg distinction without color alone and preserving existing map interaction targets.
- [X] T014 [US1] Run the focused travel unit/API and browser checks described in `specs/006-visual-travel-insights/quickstart.md`; verify at least five independently calculated reference journeys, including missing locations, ambiguous order and shared coordinates, and confirm map and selection regressions pass.

**Checkpoint**: Travel is available from Venues, absent from Overview, independently selectable and accessible without invented distances.

---

## Phase 4: User Story 2 - Discover how scoring changes by matchday (Priority: P1)

**Goal**: Show an accurate, filter-aware non-bar goal-scoring trend by matchday.

**Independent Test**: Apply a tournament filter spanning at least three matchdays and compare every displayed goal bucket and completeness indicator with its completed match score pairs.

### Tests for User Story 2

- [X] T015 [P] [US2] Extend `backend/tests/unit/overviewService.test.js` for score-pair goal sums across matchdays/groups, 0-0, one or both scores missing, partial and all-unavailable buckets, unknown matchday, upcoming fixtures and all existing filter dimensions.
- [X] T016 [P] [US2] Extend `backend/tests/integration/overview.test.js` to verify the additive `goalsByMatchday` response shape, ordered and null buckets, empty results, filter validation and preservation of existing outcome/totals fields.
- [X] T017 [P] [US2] Extend `frontend/tests/overview.test.js` for ordered goal trend values, incomplete markers, null gaps, separately displayed unknown matchday and accessible exact values under empty and single-matchday inputs.
- [X] T018 [P] [US2] Add browser regressions in `frontend/tests/performance/goalsTrendBrowser.mjs` for filtered goal values, unknown/incomplete scores, separate unknown matchday, no-match state, keyboard-accessible values and stale-response cleanup.

### Implementation for User Story 2

- [X] T019 [P] [US2] Add `goalsByMatchday` to `backend/src/services/overviewService.js` using the existing completed-match filters and preserving current fields. Apply the data-model constraints verbatim: `matchday` is \"positive integer or null\" with \"Existing matchday; null is the separate unknown group.\"; `goals` is \"nonnegative integer or null\" and \"Sum of `home_score + away_score` for matches with both scores; null if none have both scores.\"; `scoredMatches` is a \"nonnegative integer\" and \"Number of completed matches in the bucket with both scores.\"; `missingScoreMatches` is a \"nonnegative integer\" and \"Number of completed matches in the bucket missing either score.\" Ensure \"`goals` can be zero only when `scoredMatches > 0`; `goals` is null exactly when `scoredMatches = 0`.\" Sort known matchdays numerically, the null bucket last, and return `[]` for no completed matches.
- [X] T020 [P] [US2] Extend `frontend/src/utils/overview.js` with a matchday goal view model that separates the null bucket, represents known-zero, partial subtotal and unavailable values distinctly, and supplies exact accessible values without altering existing outcome and total models.
- [X] T021 [US2] Add a filtered point-and-line goal trend and keyboard-accessible exact-value details in `frontend/src/views/overview.js`, keeping unknown matchday separate, displaying partial/gap/empty/error states, and extending existing request-version and chart cleanup to the new visual.

**Checkpoint**: Goal trends and accessible values match filtered completed score pairs independently of the geographic travel feature.

---

## Phase 5: User Story 3 - Read a visual-first Overview without bar charts (Priority: P2)

**Goal**: Keep tournament and team analyses accessible while removing every Overview bar chart and reducing explanatory prose.

**Independent Test**: Inspect default, filtered and selected-team Overview states at desktop and mobile sizes; verify no bars, independent filters, and accessible home/away counts and tournament outcomes.

### Tests for User Story 3

- [X] T022 [P] [US3] Update `frontend/tests/team-comparison.test.js` for non-bar home/away models, exact wins/draws/losses, empty roles and unclassifiable matches using `unknown = matchesPlayed - wins - draws - losses`.
- [X] T023 [P] [US3] Add browser checks in `frontend/tests/performance/overviewVisualBrowser.mjs` for no vertical/horizontal/grouped/stacked bar charts in default, filtered and selected-team states, keyboard-accessible outcome values, desktop/mobile controls, empty/error states and independent filters.

### Implementation for User Story 3

- [X] T024 [US3] Replace the grouped-bar view model in `frontend/src/utils/teamComparison.js` with distinct home/away non-bar datasets and exact values; implement \"`unknown = matchesPlayed - wins - draws - losses`\" and preserve the distinction between zero played and played with zero classifiable outcomes.
- [X] T025 [US3] Replace the team bar chart with two labelled home/away doughnut summaries and accessible exact counts in `frontend/src/views/team-comparison.js`, including explicit unknown-result counts and empty/unavailable states; destroy both charts immediately on filters, navigation and cleanup.
- [X] T026 [US3] Simplify default explanatory paragraphs and progressively disclose detailed values in `frontend/src/views/overview.js` while preserving goal and outcome trends, home/draw/away/unknown counts by matchday and overall, tournament totals, filter independence and accessible labels.
- [X] T027 [US3] Refine responsive visual hierarchy and compact result/detail presentation in `frontend/src/styles/main.css`, keeping essential units, completeness, selection, estimate caveats, errors and keyboard-accessible details visible or discoverable as specified.

**Checkpoint**: All Overview analytics remain available and no Overview state uses a bar chart.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Finish documentation, verification, measurable outcomes and integration.

- [X] T028 [P] Update `README.md` for the relocated estimated journey, country-picker map interactions, visual goal trend, non-bar team comparison, accessible details and relevant data limitations.
- [X] T029 [P] Update `specs/001-nations-league-analytics/contracts/openapi.yaml` with the additive `goalsByMatchday` bucket fields and travel-venue coordinate/precision fields and their nullability and constraints, without removing existing API properties or error responses.
- [X] T030 Register `frontend/tests/performance/venueTravelBrowser.mjs`, `frontend/tests/performance/goalsTrendBrowser.mjs` and `frontend/tests/performance/overviewVisualBrowser.mjs` in `package.json`'s existing performance command; retain the existing browser, map wheel and performance checks.
- [X] T031 Run the focused tests and `npm test`, `npm run build`, and `npm run test:performance` as specified in `specs/006-visual-travel-insights/quickstart.md`; fix introduced regressions and verify the existing 3-second initial-render and 1-second filter limits.
- [X] T032 Measure and record in `specs/006-visual-travel-insights/quickstart.md` the default-visible explanatory-prose text and count for the same unfiltered Albania case: at most 37 words against the recorded 53-word baseline, or at least 30% below any legitimately re-established baseline, without removing required labels or accessible alternatives.
- [ ] T033 Conduct and record real-participant usability results in `specs/006-visual-travel-insights/quickstart.md`, including participant count, individual completion times and success for the country/total/leg/matchday-goal tasks, and ease-of-scanning feedback; verify the 90%-within-two-minutes and 80% ease-of-scanning targets without claiming success absent evidence.

---

## Dependencies & Execution Order

### Phase Dependencies

- Setup T001 precedes presentation changes; Phase 2 requires no new infrastructure.
- US1 and US2 are both P1 and are independently deliverable after setup. US3 can be developed after setup, but changes to shared files must be serialized as listed below.
- Polish follows completion and integration of the story changes. T028 and T029 can run concurrently after the relevant behavior and response shapes are stable; T030 precedes T031. T032 depends on the final presentation, and T033 requires real participants and a working integrated feature.

### User Story Dependencies

- **US1 (P1)**: No dependency on US2 or US3. T002–T006 precede implementation; T007 and T008 can run concurrently, T009 follows T008, T010 follows T007–T009, and T011–T014 complete relocation and validation.
- **US2 (P1)**: No functional dependency on US1 or US3. T015–T018 precede implementation; T019 and T020 can run concurrently against the agreed contract, and T021 follows both. Serialize T021 after T012 if both modify `frontend/src/views/overview.js`.
- **US3 (P2)**: No data dependency on US1 or US2 for the home/away redesign. T022–T023 precede T024–T027; serialize T025 after T011 for `frontend/src/views/team-comparison.js`, T026 after T021 for `frontend/src/views/overview.js`, and T027 after T013 for `frontend/src/styles/main.css`.

### Parallel Opportunities

- After T001, T002–T006 can be authored in parallel; T007 and T008 can be implemented in parallel after the relevant tests are written.
- After T001, T015–T018 can be authored in parallel; T019 and T020 can be implemented in parallel after their tests.
- After T001, T022 and T023 can be authored in parallel; shared-file changes follow the serialization rules above.
- T028 and T029 edit different documentation files and can proceed in parallel once the corresponding features and contracts are stable.

## Parallel Examples

### User Story 1

Run T002, T003, T004, T005 and T006 concurrently; after the tests are written and demonstrated to fail for the intended missing behavior, run T007 and T008 concurrently.

### User Story 2

Run T015, T016, T017 and T018 concurrently; after the tests are written, run T019 and T020 concurrently before integrating T021.

### User Story 3

Run T022 and T023 concurrently, then implement T024 and T025 in order. Coordinate T026 and T027 with the earlier changes to their respective files.

## Implementation Strategy

### MVP First

1. Complete T001 and reuse the existing foundation.
2. Complete US1 tests and implementation, then perform its independent T014 validation.
3. Demonstrate selectable map journeys, preserving the existing Overview results and filters.

### Incremental Delivery

1. Deliver US1 geographic travel and validate it independently.
2. Deliver US2 goal trends and validate filtered scores independently.
3. Deliver US3 non-bar, visual-first Overview and validate retained analytics.
4. Complete cross-cutting documentation, automated checks, measured prose reduction and real-participant usability checks. Keep T033 open when participants are unavailable.

## Notes

- Use the existing Node 24, dependencies and browser fixture; do not install packages unless missing, add a migration, or mutate the source archive.
- Keep keyboard-accessible value alternatives and explicit errors even when reducing default-visible prose.
- Do not delete the previous navigation, race, wheel or performance coverage when updating tests for the relocated travel panel.
- Record participant counts and actual outcomes; automated checks do not prove SC-005 or the participant-satisfaction part of SC-006.
