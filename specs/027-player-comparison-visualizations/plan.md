# Implementation Plan: Player Comparison Visualizations

**Branch**: `players` | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/027-player-comparison-visualizations/spec.md`

## Summary

Keep the existing percentile radar as the overview, replace the raw-values table with six compact single-stat comparison charts, and add a paired horizontal percentile chart. Reuse the current Chart.js rendering patterns and comparison payload; retain missing-value semantics and provide nonvisual access to chart values without displaying data tables.

## Technical Context

**Language/Version**: JavaScript ES modules; Node.js >=24 <25 for project commands  
**Primary Dependencies**: Existing Chart.js 4.x and frontend chart factory; no new dependencies  
**Storage**: Existing SQLite-backed player-statistics data; no schema or data changes  
**Testing**: Node built-in test runner (`node --test`), focused frontend tests, and Vite production build  
**Target Platform**: Responsive browser-based dashboard  
**Project Type**: Full-stack web application; this feature is limited to the player-comparison frontend  
**Performance Goals**: Render all comparison visualizations from the existing comparison response without extra data requests  
**Constraints**: Preserve the six statistics, existing percentile calculation/population, consolidated-total semantics, null-versus-zero distinction, and accessible chart information  
**Scale/Scope**: One comparison view; two players; six metrics; one radar, six original-value mini charts, and one percentile comparison chart

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Rationale |
|---|---|---|
| Code Quality | PASS | Reuse existing chart and player-comparison helpers; keep visualizations and data shaping focused. |
| Testing | PASS | Add focused tests for chart data, missing/equal values, and chart configuration; run the frontend tests and build. |
| Maintainability | PASS | Keep comparison model and UI rendering in their established frontend modules; no new dependency or backend layer. |
| Reliability | PASS | Preserve current API semantics, loading/error handling, and explicit unavailable values. |

No constitution violations are identified.

## Project Structure

### Documentation (this feature)

```text
specs/027-player-comparison-visualizations/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── checklists/requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── components/chartFactory.js
│   ├── styles/main.css
│   ├── utils/playerComparison.js
│   └── views/player-comparison.js
└── tests/
    ├── chartFactory.test.js
    └── player-comparison.test.js
```

**Structure Decision**: Extend the existing player comparison view, model, chart helper, styles, and tests. The feature changes no backend endpoints, database schema, or public data contracts.

## Complexity Tracking

No constitution violations require justification.
