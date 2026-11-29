# Implementation Plan: Venue Results Charts and Simplified Filters

**Branch**: `palinew` (actual Git branch; setup identifies feature `016-venue-results-charts`) | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/016-venue-results-charts/spec.md`

## Summary

Remove the Overview tournament-filter panel and its embedded team-comparison section, leaving the remaining overview charts unfiltered. Move home/away result charts into Venues, drive them from its existing country picker, and retain only group and matchday result filters. Replace the standalone results table with exact, accessible counts beside each role chart, including empty and unknown states. Preserve existing venue insights and independent result-filter behavior.

This design supersedes the overlapping [015 plan](../015-simplify-results-filters/plan.md), especially its Overview placement and independent team selector; it does not depend on implementing 015 first.

## Technical Context

**Language/Version**: JavaScript ES modules; Node.js 24.x.

**Primary Dependencies**: Vite 7, Chart.js 4, Leaflet, Express 5, Playwright Core and existing browser DOM; no new dependencies.

**Storage**: Existing SQLite archive, read for analytics; no schema or data changes.

**Testing**: Node's built-in test runner, existing frontend/unit and backend/integration tests, and explicit Playwright Core browser tests with Chrome/Chromium.

**Target Platform**: Modern desktop and mobile browsers with the existing Node.js application server.

**Project Type**: Web application with frontend and existing HTTP API.

**Performance Goals**: Preserve relevant existing dashboard rendering and result-filter response targets; the specification introduces no additional numerical latency target.

**Constraints**: One shared selected country, exact completed-match counts, explicit zero and unknown values, keyboard and assistive-technology access, isolated result filters, race-safe clearing and cleanup, and no page-level horizontal overflow.

**Scale/Scope**: Overview and Venues, using existing archive teams, groups and team-result endpoint. Venue markers, journeys, group visualizations and other views retain their existing behavior.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Before research | After design |
|-----------|-----------------|--------------|
| Code quality | PASS: reuse the existing picker, result model, filter form and chart support. | PASS: one selected-country source and one result module; no duplicated outcome calculation. |
| Testing | PASS: plan targeted unit, API and browser tests for changed behavior and edge cases. | PASS: include group-only matching, picker integration, reset, switching, errors, late responses, accessibility and mobile layout. |
| Maintainability | PASS: preserve view/service boundaries and dependencies. | PASS: no new package or API shape; document new location and update affected tests rather than weakening them. |
| Reliability | PASS: preserve validation, error reporting, navigation cleanup and existing data. | PASS: invalidate pending responses on selection/filter/clear/cleanup and clear chart and count output before replacement. |

No constitution exceptions or additional complexity are required.

## Project Structure

### Documentation (this feature)

```text
specs/016-venue-results-charts/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── venue-results-interface.md
└── tasks.md                      # Later /speckit-tasks output; not created here
```

### Source Code (repository root)

```text
frontend/
├── src/views/overview.js         # remove shared filters and comparison
├── src/views/venues.js           # shared picker and result integration
├── src/views/team-comparison.js  # adapt existing role results to selected team
├── src/components/
│   ├── countryPicker.js          # existing country selection and clear behavior
│   ├── filters.js                # existing configurable filter form
│   └── chartFactory.js           # existing chart lifecycle and descriptions
├── src/utils/teamComparison.js   # derived role counts and states
├── src/styles/main.css           # responsive layout if required
└── tests/
    ├── team-comparison.test.js
    └── performance/              # existing browser fixtures and UI regression tests
backend/
├── src/services/teamHomeAwayService.js
├── src/db/repositories/matchFilters.js
└── tests/integration/teamHomeAway.test.js
README.md
```

**Structure Decision**: Adapt the existing team-comparison renderer into a selected-country-driven result component owned by Venues. Use the existing standings rankings for group options and the shared filter form for group/matchday. Keep the team-result API and backend filtering compatible with existing callers. Update directly affected browser regressions and README; preserve map marker and unrelated view behavior.

## Phase 0: Research

Decisions, evidence and alternatives are recorded in [research.md](./research.md). No technical clarifications remain.

## Phase 1: Design

1. **Overview**: Remove its tournament filter heading/form, filter-only standings lookup, and team-comparison host. Request `getOverview()` without filter values; retain loading, error, abort and chart cleanup behavior for remaining charts.
2. **Shared selection**: Instantiate one result module in Venues after the rankings data is available, passing group options from the rankings already used by the country picker. The picker's existing callback sends the selected team or `null` to it alongside the existing map, travel, history and group-goal updates. Do not fetch a second team list or create a second country selector. Initialize with no selection and show a prompt.
3. **Result scope and lifecycle**: Configure the existing filter form for `group` and `matchday` only. Keep applied filters when the picker changes or clears the country; clearing result filters resets them without affecting the picker. Applying with no selected team updates the applied scope but makes no team-results request. On any team/filter change, increment a result request version, immediately clear prior role output and show loading or selection prompt. Ignore superseded responses and invalidate them on navigation/cleanup. Do not let result failures block other venue insights.
4. **Role displays**: Derive counts from the existing result model. For both roles, render a visible semantic total and four labeled counts beside the chart in ready, empty and all-unknown states; use correct chart descriptions and no standalone table. Keep count content separate from a chart container that `renderChart` clears. Destroy chart instances during changes and cleanup.
5. **Verification and documentation**: Add focused group-only API and role-model tests and update browser scenarios to select countries in Venues. Preserve existing unrelated map, journey and group-chart assertions, overview behavior and meaningful performance checks. Test selected/cleared/edited country, applied filters across switches, no matches, unknown, errors, out-of-order responses, keyboard/accessibility, and desktop/mobile. Update the README's changed overview and venue behavior.

Data invariants and states are described in [data-model.md](./data-model.md), interface expectations in [venue-results-interface.md](./contracts/venue-results-interface.md), and validation steps in [quickstart.md](./quickstart.md). The constitution gates above have been re-evaluated after design.
