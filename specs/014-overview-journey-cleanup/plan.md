# Implementation Plan: Overview and Journey Display Cleanup

**Branch**: `014-overview-journey-cleanup` | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/014-overview-journey-cleanup/spec.md`

## Summary

Remove the tournament-filter controls from the Goals by team chart's interaction, while keeping the shared Overview filters for other charts. The chart will always use overall completed, fully scored team totals. Remove bracketed match IDs from Journey details labels while retaining dates, venues, locations, ordering, distances, and internal match IDs used by the map. Reuse the current API, SQLite data, vanilla JavaScript frontend, and tests; no new endpoint, dependency, or database migration is needed.

## Technical Context

**Language/Version**: JavaScript ES modules; Node.js `>=24 <25`; browser-side vanilla JavaScript

**Primary Dependencies**: Express 5, better-sqlite3, Vite 7, Chart.js 4, d3-voronoi-map; no new dependencies

**Storage**: Existing SQLite `matches` and `teams` tables; no persistent schema change

**Testing**: Node built-in test runner and Playwright browser tests; `npm test`, `npm run build`, and `npm run test:performance`

**Target Platform**: Node.js API and modern desktop/mobile browsers

**Project Type**: Full-stack web application with a vanilla JavaScript frontend and REST API

**Performance Goals**: Preserve existing dashboard response and rendering targets; add no extra request for the all-team totals.

**Constraints**: Other Overview filters continue to affect the other charts; Goals by team totals use all completed matches with both scores known; only the Journey details display drops match ID labels; no migration or new dependency.

**Scale/Scope**: Existing tournament archive and the Overview/Venues displays. Photo-album, EXIF, thumbnail, and image processing requirements do not apply to this feature.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Plan alignment |
|---|---|---|
| Code Quality | PASS | Reuse existing service, utility, and view patterns; keep display text separate from retained internal match metadata. |
| Testing | PASS | Extend focused service, unit, and browser tests for independent totals and journey labels. |
| Maintainability | PASS | Reuse the existing Overview response and current journey model; introduce no new service layer or dependency. |
| Reliability | PASS | Preserve other filtered charts, team-goal accessible data, all journey details, and existing unavailable-distance behavior. |

No violations or exceptions are required.

## Project Structure

### Documentation (this feature)

```text
specs/014-overview-journey-cleanup/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    └── overview-journey.md
```

### Source Code (repository root)

```text
backend/src/services/overviewService.js
backend/tests/unit/overviewService.test.js
backend/tests/integration/overview.test.js
frontend/src/views/overview.js
frontend/src/utils/overview.js
frontend/src/utils/teamTravel.js
frontend/src/components/teamTravel.js
frontend/tests/overview.test.js
frontend/tests/team-travel.test.js
frontend/tests/performance/overviewVisualBrowser.mjs
frontend/tests/performance/venueTravelBrowser.mjs
specs/001-nations-league-analytics/contracts/openapi.yaml
```

**Structure Decision**: Keep the existing single frontend/backend repository layout. The Overview service changes only the scope of the `teamGoals` aggregate; other response fields keep their current filter behavior. Journey label formatting changes in the existing frontend travel utility. Update the existing OpenAPI description and focused tests; add no API route or database entity.

## Design Decisions

- Keep the shared Tournament filters because other Overview charts depend on them, but calculate `teamGoals` from the full set of completed matches with both scores known. The existing frontend already merges league-level rows by team ID for the chart. This avoids adding a second request and prevents filter changes from altering the all-team view.
- Keep other filtered response fields, including matchday goals and team matchday rows, unchanged. Document the exception in the existing OpenAPI response description so the `teamGoals` contract is clear.
- Remove the bracketed match ID only from human-readable journey block labels in `frontend/src/utils/teamTravel.js`. Keep `matchId` in the internal `stops` model so map behavior and other internal consumers remain unchanged.
- Retain the current journey table, venue/date/location text, route ordering, distance labels, and unavailable-distance explanations.

## Validation Strategy

- Unit tests: filtered Overview requests return the same complete `teamGoals` totals as the unfiltered archive, while other filtered data continues to change; journey labels omit match IDs and preserve all route details.
- Integration/browser tests: confirm the Goals by team controls are not presented as chart-specific filters, the chart remains unchanged when shared filters change, and journey table labels contain no bracketed match IDs.
- Run `npm test`, `npm run build`, and `npm run test:performance`.

## Post-Design Constitution Check

The design passes all four constitution principles. It uses existing modules and test infrastructure, introduces no dependency or persistent schema changes, and preserves unrelated filter behavior, accessible chart data, internal map identifiers, and journey details.
