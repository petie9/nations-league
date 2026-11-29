# Implementation Plan: Team Shot Efficiency

**Branch**: `palinew` (existing; feature identifier `024-team-shot-efficiency`) | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

## Summary

Extend the existing Overview scatter's temporary details and accessible labels with a team-specific goals-per-attempt percentage, and add a concise visible formula. Keep the existing source, point placement and interactions.

## Technical Context

**Language/Version**: JavaScript, Node 24.
**Primary Dependencies**: Existing browser DOM/SVG, Vite, Playwright Core; no new dependencies.
**Storage**: Existing team-statistics snapshot, unchanged.
**Testing**: Node test runner and existing browser fixture.
**Target Platform**: Desktop and mobile web.
**Project Type**: Web application.
**Performance Goals**: Preserve existing dashboard and chart responsiveness.
**Constraints**: Zero denominator unavailable; one decimal percentage; accessible pointer, keyboard and touch; no 390px page overflow.
**Scale/Scope**: Overview scatter view, presentation/model logic, focused tests and README.

## Constitution Check

- **Code quality**: PASS — reuse each point's original data and a single formatter.
- **Testing**: PASS — cover calculation edges and existing interaction modes.
- **Maintainability**: PASS — no dependencies or API changes; keep calculation separate from DOM.
- **Reliability**: PASS — preserve existing exclusion, loading, error and cleanup behavior.
- **Post-design recheck**: PASS — no exceptions required.

## Project Structure

### Documentation

```text
specs/024-team-shot-efficiency/
  spec.md, plan.md, research.md, data-model.md, quickstart.md
  contracts/presentation.md, tasks.md
```

### Source Code

```text
frontend/src/utils/overview.js
frontend/src/components/teamAttemptsGoalsScatter.js
frontend/src/views/overview.js
frontend/tests/overview.test.js
frontend/tests/performance/teamAttemptsGoalsBrowser.mjs
README.md
```

**Structure Decision**: Extend existing front-end view and scatter; retain the existing API. See [research](./research.md), [data model](./data-model.md), and [presentation contract](./contracts/presentation.md).
