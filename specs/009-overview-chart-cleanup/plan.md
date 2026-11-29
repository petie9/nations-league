# Implementation Plan: Overview Chart Cleanup

**Branch**: `009-overview-chart-cleanup` | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/009-overview-chart-cleanup/spec.md`

## Summary

Remove the Goals by team presentation from Overview, keep the matchday goal
visualization as stacked columns with actual home/away values drawn inside
their segments, and remove the two chart data tables named in the
specification. Keep the results chart, shared filters, Tournament totals
table, and all existing backend response behavior. Implement the goal labels
as an opt-in Chart.js plugin in the shared chart factory and expose the exact
filtered values through the chart's accessible description.

## Technical Context

**Language/Version**: JavaScript ES modules, Node.js 24.x

**Primary Dependencies**: Vite 7, Chart.js 4.5, Express 5.1; no new runtime
dependency is required. Remove `chartjs-chart-treemap`, whose only frontend
consumer is the team-goal panel being removed.

**Storage**: Existing SQLite archive and read-only API response; no schema or
data changes.

**Testing**: Node.js built-in test runner, Playwright browser checks using
`playwright-core`, and the existing Vite production build.

**Target Platform**: Existing desktop and mobile web dashboard.

**Project Type**: Frontend refinement in the existing web application;
backend and database behavior remain unchanged.

**Performance Goals**: Preserve the existing initial-dashboard and filter
response targets exercised by `frontend/tests/performance/`; drawing labels
for the four matchday categories must not materially affect dashboard
responsiveness.

**Constraints**: Preserve active Overview filters, unknown and incomplete
score behavior, remaining chart content, and Tournament totals. Do not display
the removed charts' value tables. Do not hard-code the sample counts.

**Scale/Scope**: One Overview view; two affected Overview charts, one retained
totals table, no API or database changes. Other embedded team-analysis charts
remain unchanged. The separate photo-album requirements in the pasted context
are outside this feature.

## Constitution Check

**Pre-design gate: PASS**

- **Code Quality**: Extend the existing shared chart factory and Overview
  lifecycle rather than introducing a new rendering system.
- **Testing**: Update the existing model and browser tests for chart labels,
  removed tables, retained totals, filters, empty states, and mobile layout.
- **Maintainability**: Use a small local Chart.js plugin; do not add a
  data-label dependency or change the backend.
- **Reliability**: Continue clearing old chart instances during filter
  changes, errors, empty results, and navigation; derive labels from the
  current filtered response only.

## Project Structure

### Documentation (this feature)

```text
specs/009-overview-chart-cleanup/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    └── overview-ui.md
```

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── components/
│   │   └── chartFactory.js
│   ├── styles/
│   │   └── main.css
│   ├── utils/
│   │   └── overview.js
│   └── views/
│       └── overview.js
└── tests/
    ├── chartFactory.test.js
    ├── overview.test.js
    └── performance/
        ├── goalsTrendBrowser.mjs
        └── overviewVisualBrowser.mjs

package.json
package-lock.json
README.md
```

**Structure Decision**: Keep the existing web-application structure and make
the changes in its Overview view, view model, shared Chart.js factory, styles,
and focused tests. Remove `frontend/src/components/teamGoalsTreemap.js`,
`frontend/tests/team-goals.test.js`, and
`frontend/tests/performance/teamGoalsTreemapBrowser.mjs`; remove the retired
browser test from the performance script. Remove the treemap package and its
Chart.js registration if repository-wide usage checks still show no other
consumer. Keep the existing `teamGoals` API response and OpenAPI contract to
avoid an unrelated API compatibility change.

## Design Decisions

- **Remove only the team-goal presentation**: Remove its panel, table, and
  team-goal-specific UI control. Keep the shared Overview filter form because
  the remaining charts use it.
- **Draw segment values locally**: Add an opt-in Chart.js plugin hook for the
  stacked matchday chart. Draw each numeric value at the center of its
  corresponding visible bar segment with sufficient contrast; give zero
  values a readable baseline label because a zero-height segment has no
  interior. Do not activate value labels on unrelated charts.
- **Remove visible chart data tables**: Set the existing chart-factory
  no-table option for the Goals by matchday and completed-results charts.
  Supply a concise data-derived accessible description for each chart instead
  of a replacement visible table. Retain the completed-results summary text
  and Tournament totals table.
- **Preserve data semantics**: Use the existing `homeGoals`, `awayGoals`,
  matchday, and incomplete-score fields. Do not convert missing values to
  zero; do not change the service or endpoint.
- **Retire unused treemap code**: The treemap package and component are
  currently only used by the Goals by team panel. Remove those frontend-only
  assets; retain the backend API response and schema for compatibility.
- **Update documentation**: Revise the Overview description in `README.md` to
  document the removed team-goal section and visible in-chart values, while
  describing the two removed data tables as no longer shown.

## Constitution Check

**Post-design gate: PASS**

- Changes stay within the existing modular frontend; no new service, storage,
  migration, or dependency is required.
- Unit and browser tests cover exact display behavior and existing filter,
  empty, error, and navigation states.
- Accessibility remains addressed by chart names, legends, visible values,
  and data-derived descriptions while the requested tables are removed.
- Existing backend goal and results behavior remains unchanged.
