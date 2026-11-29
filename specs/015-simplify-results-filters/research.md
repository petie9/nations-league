# Research: Simplified Results Filters and Charts

## Overview data scope

**Decision**: Remove the overview-only form and fetch the overview without filters; keep the embedded team's filters independent.

**Rationale**: `frontend/src/views/overview.js` currently passes the same selected filters to all overview charts and performs a standings lookup only to populate its form. `getOverview()` already supports an empty filter set. The nested team view has its own request and form, so removing the overview lookup must not remove the team's standings lookup.

**Alternatives considered**: Hide the filter but retain its state or keep it for some overview charts. Both can leave invisible filtering and contradict the requested overall scope.

## Team group filtering

**Decision**: Reuse `createMatchFilters` with `fields: ["group", "matchday"]`, preserving apply/reset and the existing team selector.

**Rationale**: The shared form already supports field selection and validation. The team-results endpoint accepts group without league or date; `buildMatchFilter` compares the group name directly. A read-only check of the checked-in database found that all 14 distinct standings group names and league pairs match those in matches, e.g. `Group A1`. The selected group therefore identifies the league for this archive without a backend contract change.

**Alternatives considered**: Add a derived league parameter, or change common backend filtering. Neither is needed for the observed archive, and changing shared query behavior would affect other callers. The exact-name assumption is recorded in the specification; if future archives violate it, the data contract needs revisiting instead of silently merging groups.

## Counts, accessibility and edge states

**Decision**: Display each role's total and a semantic, visible key listing all four counts next to its doughnut chart, including zero and unknown; provide matching accessible chart text. Keep the same text available for empty and all-unknown states.

**Rationale**: `createTeamComparisonModel` already computes unknown as total minus classified results and distinguishes ready, empty and unavailable states. Chart.js's canvas legend alone is not sufficient for screen-reader access and does not convey totals or explicit zero unknown counts. The current chart description points to the table being removed. `renderChart` clears its description container when data tables are disabled, so the persistent visible summary must be separate from that container or populated after chart rendering.

**Alternatives considered**: A replacement table retains the clutter explicitly being removed. Tooltips, color-only segments, or segment labels alone are insufficient for keyboard access, zero counts, and absent charts.

## Asynchrony and failure handling

**Decision**: Keep the existing request-version and active-view checks; clear per-role summaries as well as charts before loading and after errors. Do not retain old counts while a new selection loads.

**Rationale**: Both views already protect against late results and clean up chart instances. New adjacent summaries must participate in the same lifecycle to avoid showing results for a prior team or filter.

**Alternatives considered**: Leave old values visible until the response arrives; rejected because the specification prohibits presenting stale results as current.

## Verification strategy

**Decision**: Use existing Node tests and browser fixture, adding focused cases and updating affected browser assertions; run a build before browser tests.

**Rationale**: `frontend/tests/performance/overviewVisualBrowser.mjs`, `goalsTrendBrowser.mjs`, `combinedAnalyticsBrowser.mjs` and `dashboardBrowserPerformance.mjs` currently rely on the removed overview form or result table. `teamComparisonResultsBrowser.mjs` already describes the intended adjacent role summaries but is not in the default performance script. Preserve relevant assertions while adapting intentional changes; inspect other explicit browser tests such as `calendarHeatmapBrowser.mjs` if they are run. The browser fixture requires Chrome/Chromium and serves the production build.

**Alternatives considered**: Rely only on model tests or drop browser assertions. Neither verifies actual controls, exact visible/accessibility values, responsive layout, nor stale UI.
