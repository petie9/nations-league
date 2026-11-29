# Implementation Plan: Team Goal Visualizations

**Branch**: `011-team-goal-visualizations` | **Date**: 2026-11-29 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/011-team-goal-visualizations/spec.md`

## Summary

Add two team-level goal visualizations to Overview: a flat, country-per-cell
Voronoi treemap weighted by filtered goals, and a matchday streamgraph with a
separate series for every country. Reuse the current Overview filtering and
team totals, add per-team/per-matchday goal subtotals to the existing API
response, expose exact values in accessible data tables, and remove the
existing Tournament totals panel. Do not create league regions or add a
database migration.

## Technical Context

**Language/Version**: JavaScript ES modules; Node.js 24 (`>=24 <25`)

**Primary Dependencies**: Existing Vite 7 and Chart.js 4 frontend; Node.js 24,
Express 5, and better-sqlite3 12 backend. Add `d3-voronoi-map@2.1.1` for the
one-level weighted Voronoi layout and `d3-shape@2.1.0` for streamgraph stack
and SVG path primitives. Keep both libraries isolated to their relevant
frontend components.

**Storage**: Existing SQLite database; read existing completed matches, score
pairs, teams, and matchdays. No schema or migration changes.

**Testing**: Node's built-in test runner, existing Playwright browser tests,
`npm run test:performance`, `npm test`, and `npm run build`.

**Target Platform**: Existing web application in supported desktop and mobile
browsers; frontend bundled by Vite and served with the Express application.

**Project Type**: Existing frontend/backend web application.

**Performance Goals**: Preserve existing measured limits: initial dashboard
render under 3 seconds, common Overview filtering under 1 second, and the
Overview API response under 3 seconds on the repository's local test dataset.
Bound iterative Voronoi computation and verify it does not break those
browser/API thresholds.

**Constraints**:

- All totals use completed matches with both scores present and obey the
  existing Overview filters.
- Zero-goal participating teams remain available in accessible data but are
  not given misleading positive-area Voronoi cells.
- The streamgraph uses numbered matchdays in ascending order; unknown
  matchdays are not plotted.
- Exact values remain readable without relying on color, cell area, or
  streamgraph vertical position.
- Remove the Tournament totals panel without changing unrelated Overview
  charts.
- Additive API changes preserve current response fields, filters, and error
  behavior.

**Scale/Scope**: Existing tournament data has 104 completed matches and the
participating national teams. Work is limited to the Overview service/API
contract, view model, two chart components, responsive styles, focused tests,
and feature documentation.

## Constitution Check

### Pre-design gate

- **Code Quality**: Pass. Keep API aggregation, chart-data derivation, and
  rendering in their existing backend, utility, and component layers.
- **Testing**: Pass. Add focused unit, API, and browser coverage, including
  zero goals, unknown matchdays, filters, empty results, and responsive
  rendering.
- **Maintainability**: Pass. Reuse the existing Overview response and filters;
  justify only two narrowly scoped D3 modules for chart forms not provided by
  current dependencies.
- **Reliability**: Pass. Retain explicit API errors and replace stale chart
  output on empty/error/filter changes; do not treat incomplete scores as
  zero.

### Post-design gate

Pass. The design adds one additive aggregate and two isolated SVG
visualizations, introduces no persistence or migration changes, and preserves
existing API/UI behavior outside the requested panels. The D3 dependency
compatibility risk is constrained by isolation and a production-build check.

## Project Structure

### Documentation (this feature)

```text
specs/011-team-goal-visualizations/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── overview-api.md
│   └── overview-ui.md
└── tasks.md              # Created by /speckit-tasks
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── services/overviewService.js
│   └── api/routes/index.js
└── tests/
    ├── unit/overviewService.test.js
    ├── integration/overview.test.js
    └── performance/dashboardPerformance.test.js

frontend/
├── src/
│   ├── components/
│   │   ├── teamGoalsVoronoi.js
│   │   └── teamGoalsStreamgraph.js
│   ├── utils/overview.js
│   ├── views/overview.js
│   └── styles/main.css
└── tests/
    ├── overview.test.js
    ├── team-goal-visualizations.test.js
    └── performance/overviewVisualBrowser.mjs

specs/001-nations-league-analytics/contracts/openapi.yaml
package.json
README.md
```

**Structure Decision**: Extend existing backend and frontend modules rather
than creating new applications or endpoints. Add one component per
visualization, derive both from the shared Overview view model, and extend the
existing `overviewVisualBrowser.mjs` regression, which is already included
in the `test:performance` script.

## Design and Implementation

### API and aggregation

1. Keep `teamGoals` as the filtered source for overall country totals.
   The frontend aggregates by stable `teamId` if necessary and ignores
   `leagueName` when laying out or coloring the chart.
2. Add `teamGoalsByMatchday` to the existing Overview service and response.
   Aggregate home and away goals by team and matchday only for completed
   matches with both scores present. Use the same filter normalization and
   predicates as the existing Overview aggregates.
3. Include `matchday: null` rows for unknown matchdays so totals can be
   reconciled; sort numbered matchdays ascending, null last, then team name
   and stable ID.
4. Update the canonical OpenAPI schema and API tests. This is additive; no
   migration, route, or error-shape change is needed.

### View model

1. Extend `createOverviewViewModel` to accept team totals and matchday
   subtotals.
2. Build treemap cells from positive totals only. Retain all teams, including
   zero-goal teams, in a complete accessible totals table.
3. Build the streamgraph domain from numbered matchdays and its series from
   the filtered team population. Fill missing country/day values with zero;
   disclose unknown-day totals separately in the accessible data.
4. Provide explicit empty-state data when no eligible scored matches or no
   numbered matchdays exist. Do not use prior response data as a fallback.

### Voronoi treemap

1. Add `d3-voronoi-map@2.1.1`; isolate its import and layout code in
   `teamGoalsVoronoi.js`.
2. Give each positive-goal team one flat cell weighted by its goal total.
   Do not group cells by league.
3. Configure deterministic initial positions and bounded layout iterations;
   ensure all positive weights remain represented. Render exact team names
   and totals through SVG labels/details and the associated HTML table.
4. Recalculate for the available container size. Disconnect resize
   observers and remove SVG/listener state when the Overview view is replaced.

### Matchday streamgraph

1. Add `d3-shape@2.1.0`; isolate stack/path generation in
   `teamGoalsStreamgraph.js`.
2. Use `stackOrderInsideOut` and `stackOffsetWiggle` over the ordered
   matchday domain. Generate one colored path per country, including
   zero-valued positions.
3. Clearly state that band thickness represents goals and the wiggle baseline
   shifts vertically. Show exact country/day values on pointer and keyboard
   focus where chart details are interactive, and in the associated HTML
   data table in all cases.
4. Keep country-to-color assignment stable; do not make color the only way to
   identify a team.

### Overview integration and accessibility

1. Add both chart panels to the existing Overview view and feed them from
   the same filtered response as the existing result charts.
2. Preserve loading, error, and empty states. On a new filter response,
   replace both chart and table data together; remove stale content if no
   eligible results remain.
3. Associate each SVG chart with a heading and explanatory text; associate
   its HTML data table with the chart as a text alternative.
4. Remove the Tournament totals panel, keep unrelated panels unchanged, and
   add responsive styles without horizontal page overflow.

### Validation

- Unit tests: aggregation and view-model rules for eligible score pairs,
  team IDs, zero teams, missing round combinations, unknown matchdays,
  deterministic ordering, and empty input.
- API integration tests: additive response shape, filter parity, completed
  score eligibility, zero totals, unknown-day subtotal, and ordering.
- Browser tests in `frontend/tests/performance/overviewVisualBrowser.mjs`:
  one cell per positive-goal country, no league grouping,
  accessible zero-goal rows, stream layers and values, filter refresh,
  loading/error/empty states, desktop/mobile layout, no stale charts, and
  Tournament totals remaining absent.
- Performance and bundle validation: run the existing
  `test:performance` suite, preserve existing API/render/filter thresholds,
  and run `npm run build`.
- Documentation: update `README.md` and the feature `quickstart.md` so they
  describe the new team-level charts, removed totals panel, and validation
  steps.
- Run the repository's full `npm test` suite after focused checks pass.

## Complexity Tracking

No constitution violations. Two small D3 modules are justified because the
requested weighted Voronoi layout and wiggle-offset streamgraph are not
provided by the existing Chart.js components; each is isolated to one chart.
