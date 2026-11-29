# Implementation Plan: Completed-Match Result Filters

**Branch**: `palinew` (current Git branch; setup identifies feature `017-completed-match-filters`) | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/017-completed-match-filters/spec.md`

## Summary

Restrict Venues' home/away result filters to the selected country's completed matches. Retrieve distinct group/matchday pairs independently of the applied result scope, derive dependent choices locally, and replace the result matchday input with a bounded select. Reconcile applied filters on country changes, retain the previous scope across a temporarily cleared picker, and keep draft edits separate from displayed results. Preserve existing result counts and unrelated venue and Overview behavior.

## Technical Context

**Language/Version**: JavaScript ES modules; Node.js 24.x.

**Primary Dependencies**: Existing Express 5, better-sqlite3, Vite 7, Chart.js 4, Leaflet and Playwright Core; no new dependencies.

**Storage**: Existing read-only analytics queries over the SQLite archive; no schema or archive changes.

**Testing**: Node's built-in test runner, backend integration and frontend model tests, and existing Playwright Core browser fixtures.

**Target Platform**: Existing Node.js server and modern desktop/mobile browsers.

**Project Type**: Web application with a frontend and HTTP API.

**Performance Goals**: Preserve existing initial-render and result-filter latency thresholds; the spec adds no new numerical latency target.

**Constraints**: Country-scoped completed matches in either role; exact group/matchday combinations; unknown values preserved in unrestricted results; no arbitrary specific values; explicit errors; asynchronous race safety; accessible responsive controls; existing result API compatibility.

**Scale/Scope**: One Venues result filter panel and its team-data service. The current archive contains approximately 104 completed matches; no fixed match limit or pagination assumption may exclude future data.

## Constitution Check

| Principle | Before research | After design |
|-----------|-----------------|--------------|
| I. Code Quality | PASS: reuse the existing team service and result component; separate scope derivation from DOM behavior. | PASS: one source for completed-match facets; keep draft and applied transitions explicit. |
| II. Testing | PASS: plan focused API, model and browser tests for core flows and edge cases. | PASS: cover missing/unknown data, combinations, state transitions, failures, races and accessibility; update affected regressions. |
| III. Maintainability | PASS: retain existing service/UI boundaries and dependencies. | PASS: small additive endpoint and a result-specific filter configuration; no data migration or new package. |
| IV. Reliability | PASS: validate inputs and surface failures while preserving unrelated views. | PASS: block stale choices and result requests, invalidate both async flows, communicate resets and errors, preserve existing result endpoint. |

No constitutional exception is required.

## Project Structure

### Documentation (this feature)

```text
specs/017-completed-match-filters/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   └── result-filter-options.md
├── quickstart.md
└── tasks.md                      # produced by /speckit-tasks, not by planning
```

### Source Code (repository root)

```text
backend/
├── src/api/routes/index.js
├── src/services/teamHomeAwayService.js
└── tests/integration/teamHomeAway.test.js
frontend/
├── src/api/teams.js
├── src/components/filters.js
├── src/views/team-comparison.js
├── src/views/venues.js
├── src/utils/                    # scope/choice model if extraction is useful
├── src/styles/main.css           # only if the existing layout requires adjustment
└── tests/                        # focused models and existing browser regressions
README.md
```

**Structure Decision**: Add a read-only team result-filter-options endpoint using the same team validation and completed-match source as role results. Adapt the existing result component and shared filter form without changing other callers' defaults. The selected-country callback in Venues remains the sole selection source; remove obsolete rankings-derived result options. Keep API compatibility for existing result consumers.

## Phase 0: Research

Research and rejected alternatives are recorded in [research.md](./research.md). The existing schema constrains known matchdays to positive integers; the facet query preserves nullable group and matchday values and does not rely on standings or paginated match lists. No unresolved technical clarification remains.

## Phase 1: Design

1. **Completed-match facets**: Add `GET /api/v1/teams/:teamId/result-filter-options`, returning distinct `{ groupName, matchday }` pairs for all finished home or away matches of an existing team. Preserve `null` values and an empty array for zero matches. Verify positive team IDs and unknown-team/data errors consistently with the existing result endpoint.
2. **Choice model**: Derive distinct named groups and group-dependent known matchdays from the complete facet set, sorting matchdays numerically. Unrestricted group includes null-group rows. Validate selected group and matchday against the same facets before applying; keep nullable pairs so a match with both fields missing is not mistaken for no completed matches.
3. **Filter controls**: Configure the existing shared form with a result-only bounded matchday select and dynamically replaceable options, preserving existing behavior for other callers. Disable specific selection and Apply while no country or facets are available; allow unrestricted choices when a selected country has no completed matches. Show the applied scope when it differs from draft controls. A draft group change resets an incompatible draft matchday without triggering results.
4. **Lifecycle and transitions**: On country clear/edit or change, immediately clear country-specific choices, charts and values, invalidate facet and result requests, and retain only the last applied scope privately. On a new country, discard draft edits, load its facets, reconcile applied group then matchday, communicate resets, synchronize controls, and request results with the reconciled scope. On failure, show an error, keep stale choices unavailable and leave unrelated venue insights usable. Cleanup invalidates both asynchronous paths, including deferred reset callbacks.
5. **Verification and documentation**: Extend backend integration tests for exact facet pairs and errors; add focused scope-model tests; adapt browser tests to available select options, explicit fixture data, draft/apply separation, switches, clear, resets, missing/unknown values, races and errors. Preserve map/journey/Overview and performance checks rather than removing them. Update the README and any directly affected user-facing instructions.

Data details and transition invariants are in [data-model.md](./data-model.md), endpoint and interaction expectations in [result-filter-options.md](./contracts/result-filter-options.md), and executable validation guidance in [quickstart.md](./quickstart.md).
