# Research: Overview Chart Cleanup

## Decisions

### Draw matchday values with a local Chart.js plugin

**Decision**: Add an opt-in chart plugin to the existing shared chart factory
and enable it only for the stacked Goals by matchday chart. Draw each
home/away value inside its bar segment using the rendered bar geometry. Place
zero values near the plot baseline, since a zero-height segment cannot contain
text.

**Rationale**: Chart.js is already the dashboard's charting library. Its plugin
API exposes the `afterDatasetsDraw` hook, and its bar element exposes position,
base, width, and height properties. The current view has a small, fixed number
of matchday categories, so drawing these labels is inexpensive. The shared
factory also already centralizes chart options and accessibility attributes.

**Alternatives considered**:

- Add a third-party data-label plugin: rejected because the project can meet
  this requirement with its existing Chart.js dependency and adding a
  dependency would not provide enough benefit.
- Use a separate table or external labels: rejected because the user
  explicitly requests the values inside the columns and removal of the
  separate table.
- Hard-code the example counts: rejected because active filters and archive
  changes must update the values.

### Replace removed tables with chart descriptions, not hidden tables

**Decision**: Keep the existing chart canvas accessible name and legend, and
provide a data-derived accessible description for the remaining charts. Do
not leave the removed tables hidden in the document or generate a replacement
visible table.

**Rationale**: This follows the request to remove the two tables while
preserving a non-visual way to understand chart purpose and filtered values.
The chart factory already supports `includeDataTable: false` and an
`accessibleDescription` option.

**Alternatives considered**:

- Keep the data tables visually hidden: rejected because that would preserve
  the structures the user explicitly asked to remove and create a second
  representation to maintain.
- Remove all chart descriptions: rejected because titles, series, and
  filtered values would become less accessible.

### Retain the existing API and remove only the team-goal UI

**Decision**: Remove the Goals by team panel, its view-model/component/tests,
and the treemap dependency if no remaining frontend usage exists. Keep the
backend `teamGoals` response and OpenAPI contract unchanged.

**Rationale**: The request is about what Overview displays. Removing an
already-published response field would be an unrelated compatibility change.
Repository search shows the treemap dependency is currently used only by the
team-goal component and shared chart registration.

**Alternatives considered**:

- Remove the `teamGoals` API response and schema: rejected as unnecessary
  backend scope and a possible breaking change for API consumers.
- Keep unused treemap frontend files and dependency: rejected as dead code
  once the only UI consumer is removed.

## Existing Project Evidence

- `frontend/src/views/overview.js` owns the shared Overview filters, all
  three chart panels, totals, loading/empty/error states, and chart cleanup.
- `frontend/src/components/chartFactory.js` centrally creates and destroys
  Chart.js charts and already supports charts without a visible data table
  through `includeDataTable: false` and `accessibleDescription`.
- `frontend/src/utils/overview.js` creates filtered chart data and retains
  `homeGoals`, `awayGoals`, unknown matchdays, and incomplete-score counts.
- `frontend/tests/performance/goalsTrendBrowser.mjs` verifies matchday data,
  filter changes, incomplete-score disclosure, and stale-state cleanup.
- `frontend/tests/performance/overviewVisualBrowser.mjs` verifies the
  Overview and independent team-analysis views at desktop and mobile widths.
- `frontend/tests/chartFactory.test.js` verifies stacked axes without
  changing the defaults used by other charts.
- `node_modules/chart.js/dist/types/index.d.ts` defines the
  `afterDatasetsDraw` plugin hook and the bar element's geometry properties.
- `package.json` lists `chartjs-chart-treemap`; code search found no use
  outside the retired Goals by team UI.

## Resolved Unknowns

- No new API, storage model, migration, or image-processing behavior is
  needed.
- The entire Goals by team panel is the removal scope, as recorded in the
  feature specification; shared Overview filters remain.
- Incomplete scores continue to be disclosed through the existing note and
  remain excluded from goal totals.
