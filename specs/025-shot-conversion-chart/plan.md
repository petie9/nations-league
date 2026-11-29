# Implementation Plan: Shot Conversion Chart

**Branch**: `palinew` (existing; feature identifier `025-shot-conversion-chart`) | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

## Summary

Add a ranked horizontal conversion chart adjacent to the existing scatter, using the same snapshot and formatter. Keep both in the existing panel and stack them at narrow widths. Show zero-attempt teams separately and preserve current status and scatter interactions.

## Technical Context

**Language/Version**: JavaScript, Node 24.
**Primary Dependencies**: Existing DOM/SVG, Vite and Playwright Core; no new dependencies.
**Storage**: Existing team-statistics snapshot, unchanged.
**Testing**: Node test runner and existing browser fixture.
**Target Platform**: Desktop and mobile web.
**Project Type**: Web application.
**Performance Goals**: Preserve dashboard and chart responsiveness for the tournament team set.
**Constraints**: Exact one-decimal labels consistent with scatter, proportional displayed-rate bars, accessible scrolling, no 390px page overflow, shared status and lifecycle.
**Scale/Scope**: Overview view, conversion model and chart component, styles, focused tests and README.

## Constitution Check

- **Code quality**: PASS — reuse conversion formatting and keep model logic separate from presentation.
- **Testing**: PASS — test sorting, edge values, responsive layout, scrolling and existing chart states.
- **Maintainability**: PASS — no API, storage or dependency changes.
- **Reliability**: PASS — preserve validation, loading, failure, navigation and stale-response handling.
- **Post-design recheck**: PASS — no exceptions required.

## Project Structure

### Documentation

```text
specs/025-shot-conversion-chart/
  spec.md, plan.md, research.md, data-model.md, quickstart.md
  contracts/presentation.md, tasks.md
```

### Source Code

```text
frontend/src/utils/overview.js
frontend/src/components/teamConversionChart.js
frontend/src/views/overview.js
frontend/src/styles/main.css
frontend/tests/overview.test.js
frontend/tests/performance/teamAttemptsGoalsBrowser.mjs
README.md
```

**Structure Decision**: Extend the existing panel and shared fetch; see [research](./research.md), [data model](./data-model.md), and [presentation contract](./contracts/presentation.md).
