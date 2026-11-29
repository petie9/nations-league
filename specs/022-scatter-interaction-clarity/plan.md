# Implementation Plan: Scatter Interaction Clarity

**Branch**: `palinew` (existing; setup resolves feature identifier `022-scatter-interaction-clarity`) | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

## Summary

Retain the scatter comparison, constrain hit areas to the vicinity of markers, remove the polygon focus stroke, and highlight only the focused marker. Offer explicit nearby-position choices when multiple positions cannot be selected reliably by touch. Make shared markers equal in size with a subtle non-color distinction and matching legend.

## Technical Context

**Language/Version**: JavaScript, Node 24.
**Primary Dependencies**: Existing browser SVG, Vite and Playwright Core; no new dependencies.
**Storage**: Existing tournament statistics unchanged.
**Testing**: Node test runner and existing Chrome browser fixture.
**Target Platform**: Desktop and mobile web.
**Project Type**: Web application.
**Performance Goals**: Preserve existing dashboard performance thresholds.
**Constraints**: Exact coordinates and values; no selection beyond 24 screen pixels from marker edges; 390px usability, keyboard and assistive access.
**Scale/Scope**: Existing Overview scatter component and its browser regressions, styles, and related documentation.

## Constitution Check

- **Code quality**: PASS — extend the existing scatter component and focus behavior.
- **Testing**: PASS — browser checks cover blank clicks, focus, shared markers and three closely spaced positions across pointer, touch and keyboard.
- **Maintainability**: PASS — reuse current model and chart; no dependencies or API changes.
- **Reliability**: PASS — preserve data, view lifecycle, and visible status/error states.
- **Post-design recheck**: PASS — no exceptions required.

## Project Structure

### Documentation

```text
specs/022-scatter-interaction-clarity/
  spec.md, plan.md, research.md, data-model.md, quickstart.md
  contracts/presentation.md, tasks.md
```

### Source Code

```text
frontend/src/components/teamAttemptsGoalsScatter.js
frontend/src/styles/main.css
frontend/tests/performance/teamAttemptsGoalsBrowser.mjs
README.md
```

**Structure Decision**: Keep the current frontend model and rendering boundary. See [research](./research.md), [data model](./data-model.md), and [presentation contract](./contracts/presentation.md).
