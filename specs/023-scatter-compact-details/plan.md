# Implementation Plan: Compact Scatter Details

**Branch**: `palinew` (existing; feature identifier `023-scatter-compact-details`) | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

## Summary

Replace the oversized nearby-choice presentation with a temporary compact chart overlay containing exact team details. Keep individual positions and local hit regions, using a combined detail view for very close positions on pointer or touch and direct position focus for keyboard. Remove the pictured text and use same-size dark-green shared circles.

## Technical Context

**Language/Version**: JavaScript, Node 24.
**Primary Dependencies**: Existing browser SVG, Vite, Playwright Core; no new dependencies.
**Storage**: Existing team-statistics snapshot, unchanged.
**Testing**: Node test runner and existing Chrome browser fixture.
**Target Platform**: Desktop and mobile web.
**Project Type**: Web application.
**Performance Goals**: Preserve dashboard rendering and navigation performance.
**Constraints**: Exact underlying positions and values, accessible keyboard and touch, bounded local hit regions, no page overflow at 390px.
**Scale/Scope**: Existing Overview scatter component, styles, view status, browser tests and README.

## Constitution Check

- **Code quality**: PASS — adapt the existing component and event lifecycle without duplicated chart data.
- **Testing**: PASS — focused browser regressions for shared, close and excluded states, dismissal and input modes.
- **Maintainability**: PASS — retain current model; no dependency or API changes.
- **Reliability**: PASS — keep error, empty, loading, exclusion and stale-response handling.
- **Post-design recheck**: PASS — no exceptions required.

## Project Structure

### Documentation

```text
specs/023-scatter-compact-details/
  spec.md, plan.md, research.md, data-model.md, quickstart.md
  contracts/presentation.md, tasks.md
```

### Source Code

```text
frontend/src/components/teamAttemptsGoalsScatter.js
frontend/src/views/overview.js
frontend/src/styles/main.css
frontend/tests/performance/teamAttemptsGoalsBrowser.mjs
README.md
```

**Structure Decision**: Extend existing UI only. See [research](./research.md), [data model](./data-model.md), and [presentation contract](./contracts/presentation.md).
