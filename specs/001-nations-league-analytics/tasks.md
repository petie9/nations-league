# Implementation Tasks: Nations League Analytics Dashboard

**Input**: Current specification and design documents under
`specs/001-nations-league-analytics/`

**Prerequisites**: `spec.md`, `plan.md`, `data-model.md`,
`contracts/openapi.yaml`, and `quickstart.md`.

**Existing foundation**: Node/Vite/Express/SQLite setup, archive import,
centralized errors, venue map and in-place history, overview chart, shared
filters, and test harness are already implemented and previously validated.
This list covers the revised analytics and removal of superseded views.

## Phase 1: Regression Tests and Domain Logic

**Purpose**: Lock down the revised analytical rules before changing APIs and
views.

- [x] T001 [P] [US1] Add unit tests for cumulative matchday ranking, inclusion
  of teams with no played matches, 3/1/0 scoring, goal-difference and goals-
  scored tie-breaks, name tie-break, and exclusion of upcoming/null-matchday
  records in `backend/tests/unit/standingsHistoryService.test.js`.
- [x] T002 [P] [US1] Add API integration tests for required league/group
  filters, reconstructed history response, no completed matchdays, unknown
  groups, and invalid query values in
  `backend/tests/integration/standingsHistory.test.js`.
- [x] T003 [P] [US3] Update unit and integration tests to require only
  home/away matches played and W-D-L counts, apply match filters, identify an
  empty home/away category, and reject unknown teams in
  `backend/tests/unit/teamHomeAwayService.test.js` and
  `backend/tests/integration/teamHomeAway.test.js`.
- [x] T004 [P] [US4] Add percentile unit and player-comparison API tests for
  ascending values, ties, a one-value population, null metrics, invalid or
  repeated IDs, unknown players, and raw values in
  `backend/tests/unit/playerComparison.test.js` and
  `backend/tests/integration/players.test.js`.
- [x] T005 [P] Add focused frontend utility tests for rank chart data, the
  three-outcome team chart, independent player selectors, percentile radar
  values, and raw-value table output in
  `frontend/tests/standings.test.js`,
  `frontend/tests/team-comparison.test.js`, and
  `frontend/tests/player-comparison.test.js`.

## Phase 2: Backend APIs

**Purpose**: Expose only data required by the revised views.

- [x] T006 [US1] Implement pure ranking/tie-break helpers and the reconstructed
  history service in `backend/src/services/standingsHistoryService.js`; return
  every group team at every completed matchday and label the result as
  reconstructed (depends on T001).
- [x] T007 [US1] Add validated `GET /standings/history` with required league
  and group parameters and the contract response shape in
  `backend/src/api/routes/index.js` (depends on T002 and T006).
- [x] T008 [US3] Reduce the team comparison response and SQL aggregation to
  completed home/away `matchesPlayed`, wins, draws, and losses only; retain
  competition/date filters and validate team IDs (depends on T003).
- [x] T009 [US4] Implement searchable, paginated player options and a
  two-player comparison endpoint. Calculate per-metric 0–100 percentiles over
  non-null source values, preserve raw values and nulls, and reject invalid or
  duplicate IDs in `backend/src/services/playerService.js` and
  `backend/src/api/routes/index.js` (depends on T004).

## Phase 3: Frontend Views

**Purpose**: Render the revised analytics with accessible value alternatives.

- [x] T010 [US1] Remove the three top Overview KPI cards while retaining the
  completed-results chart and permitted overview table; update the browser
  performance check so it no longer depends on those cards in
  `frontend/src/views/overview.js`,
  `frontend/tests/overview.test.js`, and
  `frontend/tests/performance/dashboardBrowserPerformance.mjs`.
- [x] T011 [US1] Add a standings matchday line chart with league/group filters,
  first place at the top, an explicit reconstruction notice, and accessible
  values; keep the imported final table clearly identified as a final snapshot
  in `frontend/src/views/standings.js` (depends on T005, T007).
- [x] T012 [US3] Replace the team metrics and goals panels with one grouped
  home/away W-D-L column chart, a matching accessible table, and a clear
  no-matches state in `frontend/src/views/team-comparison.js` and
  `frontend/src/utils/teamComparison.js` (depends on T005, T008).
- [x] T013 [US4] Build two independent searchable player selectors with
  country/position filters, a radar chart of available metric percentiles,
  and an accessible raw-value comparison table in
  `frontend/src/views/player-comparison.js`,
  `frontend/src/components/playerSelector.js`,
  `frontend/src/utils/playerComparison.js`, and
  `frontend/src/api/players.js` (depends on T005, T009).

## Phase 4: Remove Superseded Navigation and Verify

- [x] T014 Remove the standalone Matches and old Players navigation, match
  detail navigation event, obsolete UI/API modules, and standalone matches
  routes; retain venue match history inline and remove its link to match
  details in `frontend/src/main.js`, `frontend/src/views/venues.js`, and
  `backend/src/api/routes/index.js` (depends on T011–T013).
- [x] T015 Update README and quickstart instructions to describe the five
  navigation views, revised filters and charts, reconstructed standings,
  percentile comparison, and map limitations (depends on T010–T014).
- [x] T016 Run focused and full unit/integration suites, production build,
  archive-backed browser performance check, and browser walkthrough for
  navigation, filters, charts, venue history, and map-tile failure; fix all
  regressions before completion (depends on T001–T015).

**Out of scope**: Image importing, albums, thumbnails, and EXIF extraction.
