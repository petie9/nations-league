# Implementation Plan: Matchday Results Trends

**Branch**: `010-matchday-results-trends` | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/010-matchday-results-trends/spec.md`

## Summary

Keep the existing completed-results chart and its home-win/draw/away-win
summary. Add a directly associated bar chart that shows each matchday's total
known wins (`homeWins + awayWins`) and the signed change from the immediately
preceding numbered matchday. Remove the entire Tournament totals panel from
Overview. Derive all new values from the current filtered response; do not
change the API or stored data.

## Technical Context

**Language/Version**: JavaScript ES modules, Node.js 24.x

**Primary Dependencies**: Vite 7 and Chart.js 4.5 already in use; no new
runtime dependency is required.

**Storage**: Existing SQLite archive and read-only Overview API response; no
schema or data changes.

**Testing**: Node.js built-in test runner, Playwright browser checks using
`playwright-core`, and the existing Vite production build.

**Target Platform**: Existing desktop and mobile web dashboard.

**Project Type**: Frontend refinement in the existing web application;
backend and database behavior remain unchanged.

**Performance Goals**: Preserve the existing initial-dashboard and filter
response targets exercised by `frontend/tests/performance/`; the added chart
contains only the available matchday buckets and must not materially affect
dashboard responsiveness.

**Constraints**: Keep the existing results chart, summary, filter behavior,
unknown-result semantics, and empty/error cleanup. Count only known home and
away wins. Compare only with the immediately preceding numbered matchday
present in the filtered response. Remove the whole Tournament totals UI.

**Scale/Scope**: One Overview view, one derived matchday-wins chart, removal
of one totals panel, and focused unit/browser tests. No API, database, or
schema changes. Other Overview charts and embedded team-analysis content
remain unchanged. The pasted photo-album requirements are outside this
feature.

## Constitution Check

**Pre-design gate: PASS**

- **Code Quality**: Extend the existing Overview view model and shared chart
  factory; keep result aggregation separate from DOM rendering.
- **Testing**: Add unit coverage for totals/deltas and missing baselines,
  chart-plugin coverage for visible annotations, and browser coverage for
  filters, mobile layout, and complete removal of Tournament totals.
- **Maintainability**: Reuse the current Chart.js installation and local
  value-label plugin; add no package or backend behavior.
- **Reliability**: Derive values from each active filtered response, treat
  absent comparisons as unavailable, and clear old chart values on empty,
  error, filter, and navigation transitions.

## Project Structure

### Documentation (this feature)

```text
specs/010-matchday-results-trends/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── overview-ui.md
└── tasks.md                 # generated later by /speckit-tasks
```

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── components/
│   │   └── chartFactory.js
│   ├── utils/
│   │   └── overview.js
│   └── views/
│       └── overview.js
└── tests/
    ├── chartFactory.test.js
    ├── overview.test.js
    └── performance/
        ├── overviewVisualBrowser.mjs
        ├── combinedAnalyticsBrowser.mjs
        └── dashboardBrowserPerformance.mjs

README.md
```

**Structure Decision**: Keep this as a frontend-only change in the existing
Overview feature. `overview.js` will add the companion chart and remove the
Tournament totals panel; `utils/overview.js` will derive win totals, deltas,
and accessible descriptions from existing response fields;
`chartFactory.js` will draw the total and delta labels using its local
Chart.js plugin. Focused unit and existing browser tests cover the behavior.
No new API contract is needed because the Overview endpoint shape is
unchanged; the user-facing behavior is specified in
`contracts/overview-ui.md`.

## Design Decisions

- **Add a companion win-trend chart**: Preserve the current completed-results
  chart and its Home wins, Draws, Away wins, and Unknown results series. Add a
  bar chart for `homeWins + awayWins` by matchday, with the total inside each
  bar and its signed change above the bar. This separates the requested
  aggregate and change from the existing outcome breakdown without
  overloading its scale.
- **Compare only adjacent numbered matchdays**: A change is
  `currentTotal - previousNumberedMatchdayTotal` only when the exact
  preceding matchday is present in the filtered response. Do not compare
  across a missing matchday or to an older available bucket. The first
  numbered matchday, unavailable baselines, and unknown matchday use a
  non-numeric `N/A` label; unknown matchday may still display its known win
  total.
- **Reuse local chart labeling**: Extend the existing
  `segmentValueLabelsPlugin` so a dataset can provide optional change labels.
  Keep numeric totals readable inside bars and draw signed changes above
  their bars. Other charts without change labels retain their current
  behavior. Provide a data-derived accessible description for totals and
  comparisons.
- **Remove only the totals presentation**: Remove the Tournament totals
  heading, panel, and table from `frontend/src/views/overview.js`; remove its
  now-unused `tableRows` and metric-formatting projection from
  `frontend/src/utils/overview.js`. Keep the existing API response and overall
  results summary unchanged.
- **No image-album work**: The image-import, thumbnail, and album requirements
  in the supplied text do not belong to this Overview feature and are not
  included.

## Constitution Check

**Post-design gate: PASS**

- The change remains within the existing modular frontend and adds no
  dependency, API endpoint, database entity, or migration.
- Unit tests verify the total and signed-delta calculation, including zero,
  negative, first-matchday, gap, unknown-matchday, and filtered cases.
- Browser tests verify visible chart labels, accessibility descriptions,
  retained outcome content, removal of every Tournament totals element,
  filter refresh, error/empty cleanup, and mobile overflow.
- Existing backend aggregation and result response behavior remain
  unchanged.

## Complexity Tracking

No constitution violations or additional projects are introduced.
