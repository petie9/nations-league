# Implementation Plan: Team travel and tournament insights

**Branch**: `pali` (the setup script resolves the feature identifier as `005-team-travel-insights`) | **Date**: 2026-11-27 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/005-team-travel-insights/spec.md`

## Summary

Add team journey analysis derived from completed matches and approximate city coordinates, replace the aggregate results chart with a matchday/outcome breakdown, consolidate Overview and Teams without losing their respective filters, and prevent map wheel gestures from scrolling the page. Keep existing APIs compatible; expose an additive travel endpoint and an additive Overview breakdown. Journey calculations use all completed matches, not a filtered subset; missing coordinates and ambiguous chronology remain explicit. See [research.md](./research.md), [data-model.md](./data-model.md), and [contracts](./contracts/analytics.md).

## Technical Context

**Language/Version**: JavaScript ES modules; Node.js 24.x.

**Primary Dependencies**: Existing Express 5, better-sqlite3, Chart.js 4, Leaflet 1.9, Vite 7 and Playwright Core; no new dependencies planned.

**Storage**: Existing SQLite matches, teams and venues; archive CSV import and approximate-city coordinate lookup remain authoritative. No persisted journey data or schema migration.

**Testing**: Node's `node --test` unit/integration tests; Playwright Core browser checks with local Chrome/Chromium; production Vite build.

**Target Platform**: Modern desktop/mobile browsers; Node server.

**Project Type**: Existing web dashboard and JSON API.

**Performance Goals**: Preserve existing initial-render-under-3-seconds and common-filter-under-1-second checks; support all 54 archived teams and at least 104 completed matches.

**Constraints**: Accurate within the specified spherical coordinate model; totals round only after summing; no unknown leg treated as zero; no fabricated adjacency; no loss of normal outer-page scrolling or keyboard alternatives.

**Scale/Scope**: One consolidated analytics view, one map interaction correction, one additive endpoint and one additive overview response field. Source data and unrelated player and venue behavior remain unchanged.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Code quality — PASS**: Reuse common filter, chart and API patterns; keep distance and chronology logic focused and isolated from rendering.
- **Testing — PASS**: Plan focused unit, integration and browser verification for calculations, filtering, missing data, accessibility, navigation and map wheel behavior.
- **Maintainability — PASS**: Separate service computation from view rendering; reuse existing dependencies and document estimates and limits.
- **Reliability — PASS**: Preserve existing metrics and filters; explicitly represent unavailable data and report request failures; do not mutate archive or database.
- **Post-design gate — PASS**: The proposed contracts are additive, specify error/empty states, and require no new dependency or migration. No exception is required.

## Project Structure

### Documentation (this feature)

```text
specs/005-team-travel-insights/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/analytics.md
├── quickstart.md
└── tasks.md
```

### Source Code (repository root)

```text
backend/src/
├── api/routes/index.js
├── db/repositories/
└── services/                  # overview, team results and new travel service
backend/tests/
├── unit/
└── integration/
frontend/src/
├── api/                       # overview and team API clients
├── components/                # existing chart and filter components
├── utils/                     # chart view models
├── views/                     # overview, team comparison and venues
├── main.js                    # navigation
└── styles/main.css
frontend/tests/                # unit and browser verification
```

**Structure Decision**: Extend existing backend services and routes and existing frontend views, retaining the current application shell and shared components. Keep the team panel independently mountable to avoid duplicating its selector, filters, and chart lifecycle.

## Complexity Tracking

No constitution violations or exceptions.
