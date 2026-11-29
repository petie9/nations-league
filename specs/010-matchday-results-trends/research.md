# Research: Matchday Results Trends

## Decisions

### Derive matchday win totals from the existing response

**Decision**: Calculate each matchday's total known wins as
`homeWins + awayWins` in the frontend view model. Calculate a delta only when
the immediately preceding numbered matchday is present in the current
filtered `resultsByMatchday` data.

**Rationale**: The existing Overview response already groups completed
results into matchday buckets with home wins, draws, away wins, and unknown
results. The backend applies the requested filters before returning those
buckets. Deriving these presentation values avoids duplicating aggregation
logic or changing a stable response contract.

**Alternatives considered**:

- Add a new API field or database aggregate: rejected because the existing
  fields contain all required information and the feature is presentation
  only.
- Compare against the previous available bucket even when matchdays are
  missing: rejected because it would mislabel a multi-matchday gap as a
  one-matchday change.

### Keep the existing outcome chart and add a focused win-trend chart

**Decision**: Keep the existing completed-results chart and overall summary.
Add a directly associated bar chart for total known wins, with each bar
showing its total and its change from the preceding numbered matchday.

**Rationale**: The current line chart distinguishes home wins, draws, away
wins, and unknown results. A companion chart makes the requested sum and
change legible without mixing win totals with draw counts on a shared scale.
This follows the user's allowance for an additional chart while preserving
the existing breakdown.

**Alternatives considered**:

- Overlay the win total and delta on the existing three-series chart:
  rejected because it would combine different measures and scales and make
  labels harder to read.
- Replace the existing chart with only the total-win chart: rejected because
  it would remove the already useful home/draw/away outcome breakdown.

### Draw the signed changes with the existing local chart plugin

**Decision**: Extend `segmentValueLabelsPlugin` in
`frontend/src/components/chartFactory.js` to draw optional per-bar change
labels supplied by the derived chart data. Use the existing Chart.js
dependency; do not add a data-label package.

**Rationale**: The plugin already uses rendered bar geometry to draw
data-derived labels and is opt-in. It can render total counts inside bars and
signed changes above them while leaving unrelated charts unchanged.

**Alternatives considered**:

- Add a third-party label or annotation package: rejected because a small
  local extension meets the limited chart requirement without expanding
  dependencies.
- Show changes only in a visible data table or summary prose: rejected
  because the user explicitly wants the change shown on the chart.

### Remove Tournament totals from the Overview UI only

**Decision**: Remove the totals panel and its frontend-only row projection.
Keep the existing backend response fields and overall completed-results
summary.

**Rationale**: The request names the entire Overview section. The results
summary remains separately useful and is not part of the Tournament totals
panel; retaining backend fields avoids an unrelated API compatibility
change.

**Alternatives considered**:

- Remove aggregate fields from the API: rejected because this is unnecessary
  to remove the UI and could affect other consumers.
- Keep an empty totals panel or heading: rejected because the request says
  to remove the section completely.

## Existing Project Evidence

- `backend/src/services/overviewService.js` aggregates completed matches by
  `matchday`, counts `home_wins`, `draws`, `away_wins`, and
  `unknown_results`, and orders numbered matchdays before the unknown bucket.
- `frontend/src/utils/overview.js` already maps `resultsByMatchday` to chart
  datasets and creates the overall results summary.
- `frontend/src/views/overview.js` owns the completed-results chart, summary,
  Tournament totals panel, shared filters, and chart lifecycle.
- `frontend/src/components/chartFactory.js` provides an opt-in local
  `segmentValueLabelsPlugin`, data-derived canvas descriptions, and chart
  destruction/cleanup.
- `frontend/tests/overview.test.js` tests the overview view model and is the
  focused location for arithmetic and missing-baseline cases.
- `frontend/tests/chartFactory.test.js` tests plugin drawing with mocked bar
  geometry.
- `frontend/tests/performance/overviewVisualBrowser.mjs` verifies Overview
  content at desktop and mobile widths.
- `frontend/tests/performance/combinedAnalyticsBrowser.mjs` and
  `frontend/tests/performance/dashboardBrowserPerformance.mjs` verify
  initial rendering, filters, and view cleanup.

## Resolved Unknowns

- No new API, storage model, migration, or dependency is required.
- A win is a known home win or away win; draws and unknown outcomes are
  excluded from the total.
- A delta uses the exact preceding numbered matchday if present in the
  filtered response. If filtering omits that baseline, the chart displays
  `N/A`; it does not fetch or infer an unfiltered baseline.
- The unknown-matchday bucket may show its total known wins but has no
  chronological delta.
