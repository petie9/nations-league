# Implementation Plan: Overview Goal Distribution Charts

**Branch**: `008-overview-goal-charts` | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/008-overview-goal-charts/spec.md`

## Summary

Add a league-grouped treemap of team goals to Overview and replace the existing
Goals by matchday line chart with stacked home/away goal columns. Extend the
existing filtered overview response with team goal totals and home/away
matchday splits. Reuse the current SQLite match data and Overview filters;
no database migration is needed. Use a Chart.js-compatible treemap module and
retain readable data tables for both charts.

## Technical Context

**Language/Version**: Node.js 24.x with JavaScript ES modules; browser JavaScript
**Primary Dependencies**: Existing Express 5.1, Chart.js 4.5, and Vite 7; add `chartjs-chart-treemap` 5.0.2 (MIT, Chart.js >=4 peer dependency)
**Storage**: Existing SQLite database; read-only filtered aggregations, no schema changes
**Testing**: Node.js built-in test runner, backend unit/integration tests, Playwright browser checks
**Target Platform**: Existing responsive web dashboard in modern desktop and mobile browsers
**Project Type**: Web application with separate `backend/` and `frontend/`
**Performance Goals**: Preserve the existing overview response target (<3 seconds) and initial dashboard render target (<3 seconds) for the current archive.
**Constraints**: Use only completed matches with both scores present in goal totals; disclose excluded incomplete scores; apply existing Overview filters consistently; keep chart values available as readable text; do not change unrelated Overview content or add a database migration.
**Scale/Scope**: Current archive of 54 teams and 104 completed matches; two Overview goal visualizations and their existing filtered data path.

## Constitution Check

**Pre-design gate: PASS**

- **Code Quality**: Extend existing overview service, view model, chart helpers, and tests rather than duplicating filtering or chart-table behavior.
- **Testing**: Add focused service, API, model, and browser coverage for both new chart contracts, filters, missing scores, zero goals, and unknown matchdays.
- **Maintainability**: Keep existing frontend/backend separation and SQLite schema. The one treemap dependency is justified because Chart.js has no built-in treemap type; keep plugin setup localized.
- **Reliability**: Reuse the established completed-match filter, preserve `NULL` versus zero, and clear old chart state on filter changes, empty results, errors, or navigation.

## Project Structure

### Documentation (this feature)

```text
specs/008-overview-goal-charts/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    ├── overview-api.md
    └── overview-ui.md
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── api/routes/index.js
│   └── services/overviewService.js
└── tests/
    ├── unit/overviewService.test.js
    └── integration/overview.test.js

frontend/
├── src/
│   ├── components/chartFactory.js
│   ├── components/teamGoalsTreemap.js
│   ├── styles/main.css
│   ├── utils/overview.js
│   └── views/overview.js
└── tests/
    ├── overview.test.js
    ├── team-goals.test.js
    └── performance/
        ├── goalsTrendBrowser.mjs
        └── teamGoalsTreemapBrowser.mjs

specs/001-nations-league-analytics/contracts/openapi.yaml
package.json
package-lock.json
```

**Structure Decision**: Keep the current web-app architecture. The backend
continues to calculate filtered match aggregates in `overviewService.js` and
serve them through the existing Overview route. The frontend maps the response
in `utils/overview.js`, renders the stacked chart with the shared Chart.js
factory, and isolates treemap registration/rendering in
`components/teamGoalsTreemap.js`. The existing overview browser test file is
updated for the stacked chart, and a dedicated treemap browser check is added
to the performance suite. Update the canonical OpenAPI contract and keep
feature-specific API/UI behavior in the contracts directory above.

## Design Decisions

- Additive response changes to `GET /api/v1/overview`: `teamGoals`, plus
  `homeGoals` and `awayGoals` on each existing matchday goal row. Preserve
  current response fields and filters.
- Derive all new goal values from finished match rows with both scores known.
  Add goals to each participating team's corresponding side; preserve zero
  totals for teams in valid 0–0 or other fully scored matches.
- Keep incomplete-score counts in the existing matchday buckets. The frontend
  sums those counts and displays a notice that incomplete matches are excluded.
- Keep matchday grouping, including the unknown-matchday bucket. Expose that
  category in the stacked chart and accessible table only when it has at least
  one fully scored match; disclose incomplete-score counts in the chart note.
- Use Chart.js's built-in stacked bar behavior for home/away columns. No extra
  charting dependency is required for this visualization.
- Use `chartjs-chart-treemap` for the hierarchical league/team rectangles;
  present exact values and zero-goal teams in an accessible HTML table.
- Keep all aggregations in the existing read-only SQLite service. No image
  processing, filesystem storage, or database schema work belongs to this
  feature.

## Constitution Check

**Post-design gate: PASS**

- The feature reuses the established query filters and UI lifecycle while
  separating aggregation, view-model conversion, and rendering.
- API and UI behavior are specified before implementation, and validation
  covers the independent data calculations plus browser presentation.
- The new dependency is limited to the missing treemap visualization; no new
  persistence layer, database migration, or parallel charting framework is
  introduced.
- Missing scores remain distinct from zero, the data alternatives expose all
  values, and filter/error transitions cannot leave stale chart values.

## Implementation Notes

- Update `backend/src/services/overviewService.js` and the existing OpenAPI
  contract together so the response has one authoritative documented shape.
- Preserve `goals`, `scoredMatches`, and `missingScoreMatches` on
  `goalsByMatchday` for compatibility; require `goals = homeGoals + awayGoals`
  whenever `scoredMatches > 0`, and `null` subtotals when it is zero.
- For each team total, include teams appearing in at least one fully scored
  filtered match, including zero-goal teams; return an empty array when none
  qualify. Group the returned teams by the eligible match league and sort
  league/team names deterministically.
- Reuse the existing canvas lifecycle cleanup. The treemap must be destroyed
  when Overview is left or replaced, just like current Chart.js charts.
- Keep colors and data labels consistent with the UI contract: home goals blue,
  away goals green, and league identity readable without color alone.

## References

- [Feature research](./research.md)
- [Data model](./data-model.md)
- [Overview API contract](./contracts/overview-api.md)
- [Overview UI contract](./contracts/overview-ui.md)
- [Quickstart validation](./quickstart.md)
