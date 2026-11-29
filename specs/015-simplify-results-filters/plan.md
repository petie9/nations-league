# Implementation Plan: Simplified Results Filters and Charts

**Branch**: `main` (actual Git branch; setup identifies feature `015-simplify-results-filters`) | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/015-simplify-results-filters/spec.md`

## Summary

Remove the overview-wide filter panel and load its existing charts once using unfiltered tournament data. Keep the independent team selector and team-result form, restricted to optional group and matchday. Replace the standalone home/away result table with each chart's adjacent total and four explicit result counts, available in every role state and to assistive technology. Preserve error handling, asynchronous cleanup, and unrelated views and API behavior.

## Technical Context

**Language/Version**: JavaScript ES modules; Node.js 24.x.

**Primary Dependencies**: Vite 7, Chart.js 4, Express 5, existing browser DOM and Playwright Core; no new dependencies.

**Storage**: Existing read-only analytics use of the SQLite archive; no schema or data changes.

**Testing**: Node's built-in test runner, existing frontend/unit and backend/integration tests, and explicit Playwright Core browser tests with Chrome/Chromium.

**Target Platform**: Modern desktop and mobile browsers; existing Node.js application server.

**Project Type**: Web application with a JavaScript frontend and existing HTTP API.

**Performance Goals**: Preserve existing dashboard response and rendering targets; no new performance target is introduced by this specification.

**Constraints**: Exact completed-match counts, explicit zero and unknown values, keyboard and screen-reader access, independent overview/team filtering, race-safe clearing, and no page-level horizontal overflow.

**Scale/Scope**: One overview and its embedded team-comparison section; existing archive and team-result endpoint. Standalone use of the team-comparison renderer must retain equivalent behavior.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Before research | After design |
|-----------|-----------------|--------------|
| Code quality | PASS: reuse the existing filter and chart abstractions; keep the change localized. | PASS: role summaries use the existing comparison model; no duplicated data logic or new framework. |
| Testing | PASS: plan unit, integration, and browser coverage of the changed flows and edge cases. | PASS: focused verification includes group-only requests, unknown/empty states, race/error behavior and responsive/accessibility checks. |
| Maintainability | PASS: preserve the frontend/API separation and existing dependencies. | PASS: existing API remains compatible; update directly affected README and browser tests rather than introducing a new abstraction. |
| Reliability | PASS: preserve explicit errors, input validation, cleanup and current data. | PASS: clear stale per-role data during loads/errors, ignore superseded responses, and maintain accurate zero/unknown counts. |

No constitution exceptions or additional complexity are required.

## Project Structure

### Documentation (this feature)

```text
specs/015-simplify-results-filters/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── results-interface.md
└── tasks.md             # Later /speckit-tasks output; not created here
```

### Source Code (repository root)

```text
frontend/
├── src/views/overview.js              # unfiltered overview and embedded comparison
├── src/views/team-comparison.js       # group/matchday controls and role summaries
├── src/components/filters.js          # existing configurable filter fields
├── src/components/chartFactory.js     # existing chart and accessibility support
├── src/utils/teamComparison.js        # derived role counts and states
├── src/styles/main.css                # responsive layout, only if needed
└── tests/
    ├── team-comparison.test.js
    └── performance/                   # existing browser fixtures and UI regression tests
backend/
├── src/services/teamHomeAwayService.js
├── src/db/repositories/matchFilters.js
└── tests/integration/teamHomeAway.test.js
README.md
```

**Structure Decision**: Implement presentation changes in the existing frontend view and model, reusing the shared filter and chart components. Keep the backend contract and filters intact; add a targeted integration test for group-only filtering. Update existing browser tests that assume the removed overview filters or standalone results table, preserving applicable regression and performance assertions.

## Phase 0: Research

The decisions and evidence are recorded in [research.md](./research.md). There are no unresolved technical clarifications.

## Phase 1: Design

1. **Overview**: Remove its filter heading, host, filter setup and now-unnecessary standings lookup. Request the overview with no filter parameters and preserve current loading, error, abort and chart cleanup behavior. The embedded team view continues loading independently and retains its own standings lookup.
2. **Team filters**: Configure the existing shared form with only `group` and `matchday`; retain the selector, apply, reset, validation and currently applied filters across team changes. Existing backend group-only matching is sufficient for the checked-in archive; keep all existing endpoint query parameters compatible for other callers.
3. **Role results**: Replace the table with an immediately adjacent semantic summary and list for each role containing total, wins, draws, losses and unknown (including zero). Populate those for ready, empty and all-unknown states. Give each chart an accurate accessible description and ensure text remains available when no chart is drawn. Clear summaries and charts at load start and on errors; guard against stale responses.
4. **Verification and documentation**: Extend focused tests and adapt browser tests whose old UI assumptions conflict with this intentional change, including the performance suite's overview/team cases. Verify group-only and group-plus-matchday totals, clear and team-change semantics, no stale values on errors and out-of-order responses, keyboard/screen-reader labels, and narrow-screen layout. Update the README's overview/team-filter description.

Data invariants and states are described in [data-model.md](./data-model.md); user-facing and unchanged API contracts are in [results-interface.md](./contracts/results-interface.md). [quickstart.md](./quickstart.md) contains the validation procedure. The constitution check above has been re-evaluated after this design.
