# Implementation Plan: Venue Group Goal Trends

**Branch**: `012-venue-group-goal-trends` | **Date**: 2026-11-29 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification in `specs/012-venue-group-goal-trends/spec.md`

## Summary

Remove the two goal-detail tables from Overview, keep its team-goal
distribution chart, and move the matchday streamgraph to Venues. The existing
country picker already resolves each selected team to a league and group. Use
that pair to request the existing group-filtered Overview data, and build one
streamgraph series for every team in that group's roster. Keep the existing
group-history chart and venue map/travel behavior. Do not add a service,
database migration, or dependency.

The photo-album architecture text included with the planning command is
unrelated to this feature and is not included in its scope; the approved
feature specification and the existing Nations League application are the
source of truth.

## Technical Context

**Language/Version**: JavaScript ES modules; Node.js 24 (`>=24 <25`).

**Primary Dependencies**: Existing Vite 7 and vanilla JavaScript frontend;
Express 5 and `better-sqlite3` backend; Chart.js 4; `d3-shape@2.1.0` and
`d3-voronoi-map@2.1.1` are already installed. No dependency changes are
expected.

**Storage**: Existing SQLite match, team, and standings data. No new persisted
data or schema migration.

**Testing**: Node's built-in test runner, existing Playwright browser tests,
`npm test`, `npm run test:performance`, and `npm run build`.

**Target Platform**: Existing web application in supported desktop and mobile
browsers; frontend bundled by Vite and served by Express.

**Project Type**: Existing full-stack web application.

**Performance Goals**: Preserve the existing local API and dashboard targets:
Overview requests and initial rendering under 3 seconds, common filters under
1 second. A country change should display the selected group's chart within
2 seconds, as required by the specification.

**Constraints**:

- The existing Venues country picker supplies `teamId`, `teamName`,
  `leagueName`, and `groupName`; the selected country's league/group pair is
  the sole scope for the trend.
- Use the full roster of the selected group, including teams without a
  returned goal row; missing team/matchday values are zero.
- Count only completed matches with both scores known. Plot numbered
  matchdays in ascending order; exclude unknown matchdays and disclose when
  their goals are omitted without adding a data table.
- Remove the Country/Goals and Country/Matchday tables. Keep the team-goal
  distribution on Overview, but remove the matchday streamgraph from
  Overview.
- Do not add a group selector, tournament-wide fallback, database migration,
  or third-party dependency.
- Clear previous-group chart details on selection changes, empty results,
  errors, and navigation; preserve the existing group-history chart and
  venue map, selection, and travel behavior.
- Keep exact chart values inspectable through layer labels/details and an SVG
  legend rather than a data table.

**Scale/Scope**: One national-team tournament archive with a small number of
teams per group and a limited number of matchdays. Work is limited to the
Overview and Venues views, their chart view model/component, focused tests,
and feature documentation.

## Constitution Check

### Pre-design gate

- **Code Quality**: Pass. Reuse the current country picker, group-history
  pattern, filtered Overview data, chart component, and view-model layer.
  Keep group-specific derivation separate from DOM rendering.
- **Testing**: Pass. Add focused view-model, API-filter, and browser coverage
  for group changes, exact values, empty/error states, and mobile layouts.
- **Maintainability**: Pass. Reuse installed dependencies and the existing
  `teamGoalsByMatchday` response; add no parallel API or data store.
- **Reliability**: Pass. Use request-version checks consistent with existing
  Venues charts and clear stale output before loading or reporting an error.

No constitution gate fails.

### Post-design gate

Pass. The design adds one group-scoped chart experience using existing
selection and filtered data, removes only the requested tables/chart, and
preserves unrelated Overview and Venues interactions. It introduces no
migration, dependency, or new application layer.

## Phase 0: Research

Research findings and resolved design decisions are recorded in
[research.md](research.md). There are no unresolved technical clarifications.

## Phase 1: Design and Contracts

The view-model entities and rules are documented in
[data-model.md](data-model.md). The user-facing selection, chart, and state
contract is documented in [contracts/venue-group-goal-trends.md](contracts/venue-group-goal-trends.md).
The existing REST response contract remains authoritative and needs no
additive schema change. Runnable validation scenarios are in
[quickstart.md](quickstart.md).

## Project Structure

### Documentation (this feature)

```text
specs/012-venue-group-goal-trends/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── venue-group-goal-trends.md
└── tasks.md                         # Created by /speckit-tasks
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── services/overviewService.js  # Reuse existing group-filtered aggregate
│   └── api/routes/index.js          # Existing Overview query contract
└── tests/
    └── integration/overview.test.js # Verify group-filtered subtotals

frontend/
├── src/
│   ├── api/overview.js              # Reuse getOverview({ league, group })
│   ├── components/
│   │   ├── teamGoalsVoronoi.js      # Retain cells; remove data table
│   │   └── teamGoalsStreamgraph.js  # Render chart without table
│   ├── utils/
│   │   ├── overview.js              # Remove Overview streamgraph data/table
│   │   └── teamGoalTrends.js        # New group-roster and matchday model
│   ├── views/
│   │   ├── overview.js              # Remove tables and streamgraph panel
│   │   └── venues.js                # Load selected group's streamgraph
│   └── styles/main.css
└── tests/
    ├── team-goal-visualizations.test.js
    └── performance/
        ├── overviewVisualBrowser.mjs
        └── venueGroupGoalsBrowser.mjs

package.json                         # Include the new Venues regression in test:performance
README.md                            # Document the changed chart placement
```

**Structure Decision**: Extend the existing frontend and backend projects.
Keep the group goal transformation in a focused utility and the SVG rendering
in the existing streamgraph component. Venues remains responsible for
selection, loading/error states, and lifecycle cleanup. The current API
already returns per-team matchday goals for league/group filters.

## Design and Implementation

### Group selection and data flow

1. Reuse `getStandingsRankings()` and `createCountryPicker()`. The selected
   team object already carries its canonical `leagueName` and `groupName`;
   use both to avoid ambiguous group codes.
2. On selection, request `getOverview({ league: team.leagueName, group:
   team.groupName })`. Its existing `teamGoalsByMatchday` rows contain
   completed, fully scored team totals and nullable matchdays. Do not pass an
   Overview-specific matchday filter.
3. Use the selected group's roster from `rankings.groups` as the complete
   series list. Merge the returned subtotals by `teamId` and matchday, fill
   absent numbered combinations with zero, and retain only numbered
   matchdays in ascending order.
4. Sum any returned null-matchday subtotals into a short exclusion notice;
   never position these values as a numbered round. Do not render a
   replacement country-by-matchday table.

### Streamgraph and accessible details

1. Reuse the installed `d3-shape` stack with `stackOrderInsideOut` and
   `stackOffsetWiggle`. Pass only the selected group's series and
   chronologically ordered numbered matchdays.
2. Keep the selected league and group in the panel heading. Render one
   identifiable layer per roster team, use stable team identity for color,
   and include a visible team-name legend so color is not the sole identifier.
3. Keep exact per-team/per-matchday values in layer pointer and keyboard-focus
   details. Explain that band thickness represents goals and the offset
   vertical position does not represent an individual team's goal total.
4. If only one numbered matchday is available, show only that matchday and do
   not synthesize neighboring rounds. If no numbered matchdays or no scored
   goals exist, show an explicit no-trend state while retaining the group
   label.
5. Remove the streamgraph's table rendering and its Overview-specific
   accessible-table reference. Keep an accessible chart description and
   interaction labels.

### Overview cleanup

1. Remove the Country/Goals table host and table construction from the
   Overview treemap component; retain positive-goal cells and ensure each
   cell's country and goal count remain available in chart details.
2. Remove the Goals across matchdays panel, chart data alternative, and
   streamgraph loading/error handling from the Overview view model and view.
3. Keep unrelated Overview result and goal charts, filters, and API values
   unchanged.

### Venues integration and reliability

1. Add the group-goal panel alongside the existing group-history chart. It is
   in a selection-required state until a country is selected; do not show
   combined tournament goals by default.
2. On country change, clear the former group's SVG and detail text before
   loading. Ignore responses from earlier selections using a request version,
   following the existing `createStandingsHistoryChart` pattern.
3. On no group, empty results, API failure, or view cleanup, remove stale
   layers and show the appropriate selection, empty, or error message.
4. Preserve country highlighting, venue details, map behavior, group history,
   and travel panel behavior.
5. Add responsive styles for the group chart, legend, axis labels, and states;
   verify no page-level horizontal overflow.

### Validation

- Unit tests: group-team roster coverage, team/matchday aggregation,
  ascending rounds, zero-filled absent values, unknown-day exclusion, and
  empty inputs.
- API integration: league-plus-group filtering returns only the selected
  group's `teamGoalsByMatchday` rows and excludes incomplete scores.
- Overview browser regression: both requested tables and the matchday
  streamgraph are absent; the team-goal distribution and unrelated charts
  remain.
- Venues browser regression: country selection shows only its group, changes
  replace all old layers, exact values match the group-filtered data, and
  empty/error/clear/mobile states are correct.
- Run `npm test`, `npm run test:performance`, and `npm run build`; preserve
  existing dashboard and API performance thresholds.
