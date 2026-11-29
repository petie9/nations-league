# Implementation Plan: Overview Chart Enhancements

**Branch**: `013-overview-chart-enhancements` | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/013-overview-chart-enhancements/spec.md`

## Summary

Improve Overview’s team-goal Voronoi labels by checking whether each label actually fits inside its cell, keep all home/away result counts and completed-match totals beside their doughnut charts without the duplicate table, and add a responsive daily-goal calendar heatmap. Extend the existing filtered `/api/v1/overview` response with date totals and calendar range metadata; derive zero-value dates and render accessible calendar cells in the frontend. Reuse the current Node/Express/SQLite, Vite, Chart.js, and SVG/D3 stack; no schema migration or new dependency is planned.

## Technical Context

**Language/Version**: JavaScript ES modules; Node.js `>=24 <25`; browser-side vanilla JavaScript

**Primary Dependencies**: Vite 7, Express 5, better-sqlite3, Chart.js 4, d3-voronoi-map; no new dependencies

**Storage**: Existing SQLite `matches` data (`kickoff_date`, `status`, `home_score`, `away_score`); no persistent schema change

**Testing**: Node built-in test runner, Playwright browser tests; `npm test`, `npm run build`, `npm run test:performance`

**Target Platform**: Node.js API and modern desktop/mobile browsers

**Project Type**: Full-stack web application with a vanilla JavaScript frontend and REST API

**Performance Goals**: Overview filter changes update the heatmap within the specified two-second limit; date aggregation remains a grouped SQLite query and the frontend fills only the visible daily range.

**Constraints**: Preserve existing Overview filters and unrelated content; include only finished matches with both scores known in daily totals; clear stale views on loading, empty, and error states; show exact values without relying on color; avoid page-level horizontal overflow; do not add dependencies or database migrations.

**Scale/Scope**: Existing tournament archive, national-team charts, and daily dates between the archive boundaries or active date filters.

## Constitution Check

| Principle | Status | Plan alignment |
|---|---|---|
| Code Quality | PASS | Reuse existing view, utility, service, and chart patterns; keep aggregation and presentation logic separate. |
| Testing | PASS | Add focused API, unit, and browser coverage for aggregation, zero values, label fit, interactions, and filter/error states. |
| Maintainability | PASS | Extend existing modules and API response; introduce no framework or dependency. |
| Reliability | PASS | Use the existing filter validation and error handling; clear prior chart/calendar state before each request and on failure. |

No constitution violations or complexity exceptions are required.

## Project Structure

### Documentation (this feature)

```text
specs/013-overview-chart-enhancements/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    └── overview-calendar.md
```

### Source Code (repository root)

```text
backend/src/services/overviewService.js
backend/tests/unit/overviewService.test.js
backend/tests/integration/overview.test.js
frontend/src/components/teamGoalsVoronoi.js
frontend/src/components/goalsCalendarHeatmap.js
frontend/src/components/chartFactory.js
frontend/src/views/overview.js
frontend/src/views/team-comparison.js
frontend/src/utils/overview.js
frontend/src/utils/teamComparison.js
frontend/src/styles/main.css
frontend/tests/overview.test.js
frontend/tests/team-comparison.test.js
frontend/tests/team-goal-visualizations.test.js
frontend/tests/performance/overviewVisualBrowser.mjs
frontend/tests/performance/teamGoalLabelsBrowser.mjs
frontend/tests/performance/teamComparisonResultsBrowser.mjs
frontend/tests/performance/calendarHeatmapBrowser.mjs
specs/001-nations-league-analytics/contracts/openapi.yaml
```

**Structure Decision**: Keep the existing single frontend/backend repository layout. The backend service adds filtered daily aggregation and date-range metadata to the existing Overview response. Frontend utilities build chart/calendar view models, and existing view/component/style modules render them. Update the existing OpenAPI contract and focused tests; do not introduce a new API route, database table, or application layer.

## Design Decisions

- Add `calendarRange` and `goalsByDate` to the existing Overview response. The range uses the archive’s first and last dated matches, narrowed by active date bounds; league, group, and matchday filters affect the daily totals but do not shorten the default tournament-wide calendar.
- Aggregate only dated `FINISHED` rows with both scores present. Return one sorted total per date with at least one eligible match; populate intervening and zero-goal days in the frontend. If the selected scope has no eligible dated score pairs, render a clear empty state.
- Render the heatmap with semantic HTML and CSS grid rather than a new charting dependency. Expose date and exact goals to pointer and keyboard users, provide a visible color legend and focus indication, and support narrow screens.
- Preserve the doughnut charts, remove the separate home/away results table, and show each role’s completed total plus Wins, Draws, Losses, and Unknown counts—including zero—in the chart’s visible labels or adjacent immediate key.
- Replace the fixed Voronoi cell-area label cutoff with a geometric text-fit check. Draw a country code and goal count only when its visible text bounds fit within the cell; cell-contained labels cannot overlap neighboring cells. Keep full team and goal details in each cell’s accessible name.

## Validation Strategy

- Unit tests: daily goal aggregation and range bounds; frontend calendar date filling, zero days, and no-data behavior; explicit result categories and totals.
- Integration tests: filtered `/api/v1/overview` contract, including scheduled/incomplete matches being excluded and dates being sorted.
- Browser tests: compare visible Voronoi label count against the existing 1.2% area-cutoff baseline at the same viewport and verify label bounds; verify chart totals/zero counts and table removal; exercise calendar pointer/keyboard details, filters, stale responses, errors, and mobile overflow.
- Run `npm test`, `npm run build`, and `npm run test:performance`.

## Post-Design Constitution Check

The design still passes all four constitution principles: logic remains modular and follows existing project patterns; unit, integration, and browser validation cover introduced behavior; the work adds no dependency or persistent schema; and response/error/loading behavior preserves reliability by clearing stale UI and applying the existing validated filters. No exception or additional complexity is introduced.
