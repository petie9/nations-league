# Implementation Plan: Scatter Plot Clarity and Layout

**Branch**: `palinew` (existing) | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: [Feature specification](./spec.md).

## Summary

Place the existing attempts/goals scatter at the end of Overview; render one clearly explained single or shared circle per projected position, preserving all exact team details. Remove the two specified Venues sentences while retaining live operational status and results.

## Technical Context

**Language/Version**: JavaScript, Node 24.
**Primary Dependencies**: Existing Vite, Playwright Core and browser APIs; no new dependencies.
**Storage**: Existing tournament statistics; unchanged.
**Testing**: Node test runner and existing Chrome/Chromium browser fixture.
**Target Platform**: Desktop and mobile web.
**Project Type**: Web application.
**Performance Goals**: Preserve existing initial-render and country-selection thresholds.
**Constraints**: Exact values and coordinates, distinct nearby positions, shared and individual accessible interaction, error and lifecycle isolation, 390px readability.
**Scale/Scope**: Two existing views and the existing scatter component; no backend changes.

## Constitution Check

- **Code quality**: PASS — reuse grouping and interaction; remove obsolete labels and strings.
- **Testing**: PASS — focused browser regressions for shared, projected-coincident and distinct positions, view order, country lifecycle and accessibility.
- **Maintainability**: PASS — reuse existing components, no dependency or API changes.
- **Reliability**: PASS — preserve statuses, stale guards and independent chart lifecycles.
- **Post-design recheck**: PASS — no exceptions required.

## Project Structure

### Documentation

```text
specs/021-scatter-clarity-layout/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/presentation.md
└── tasks.md
```

### Source Code

```text
frontend/src/views/overview.js
frontend/src/views/team-comparison.js
frontend/src/components/teamAttemptsGoalsScatter.js
frontend/src/styles/main.css
frontend/tests/performance/teamAttemptsGoalsBrowser.mjs
frontend/tests/performance/venueResultsBrowser.mjs
README.md
```

**Structure Decision**: Extend existing UI and tests; no new data or backend interfaces. See [research](./research.md), [model](./data-model.md), and [contract](./contracts/presentation.md).
