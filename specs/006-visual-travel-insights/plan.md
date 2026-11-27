# Implementation Plan: Visual travel and tournament insights

**Branch**: `pali` (the setup script resolves the feature identifier as `006-visual-travel-insights`) | **Date**: 2026-11-27 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/006-visual-travel-insights/spec.md`

## Summary

Move team travel from Overview to the existing Venues country picker and show its ordered known legs as a selectable map overlay with compact, accessible details. Add filtered goals-by-matchday data and a non-bar trend to Overview, retain outcome and team home/away analysis with non-bar visuals, and reduce default explanatory prose without removing essential caveats or accessibility. Preserve approximate-city distance semantics, existing filters, map controls, navigation, and APIs through additive response fields. Decisions and exact behavior are documented in [research.md](./research.md), [data-model.md](./data-model.md), and [contracts/analytics.md](./contracts/analytics.md).

## Technical Context

**Language/Version**: JavaScript ES modules, Node.js 24.x.

**Primary Dependencies**: Existing Express 5, better-sqlite3, Chart.js 4, Leaflet 1.9, Vite 7 and Playwright Core; no new dependencies planned.

**Storage**: Existing imported SQLite matches, teams, and venues; approximate host-city coordinates. No source-data mutation, persisted journeys, or schema migration.

**Testing**: Node's `node --test` unit and API integration tests; Playwright Core with installed Chrome/Chromium for desktop, mobile, accessibility, lifecycle, tile failure, map interaction and performance checks; Vite production build.

**Target Platform**: Existing Node server and modern desktop/mobile browsers.

**Project Type**: Existing web dashboard and read-only JSON API.

**Performance Goals**: Preserve the existing under-3-second initial dashboard and under-1-second common local filter checks; support all 54 archive teams and at least 104 completed matches.

**Constraints**: Existing unfiltered completed-match travel scope and spherical distance calculation; city-level estimate only; no fabricated adjacency; missing scores are not zero; no bar charts in Overview; keyboard alternatives, independent filters and normal map/page interactions remain available. SC-004 uses the recorded 53-word baseline and a maximum of 37 words under the same counting rules.

**Scale/Scope**: One geographic travel visualization, one matchday goal trend, replacement of Overview's team bar chart, additive Overview and travel response fields, and directly related tests and documentation.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Code quality — PASS**: Reuse the existing journey service, match filters, map, chart factory and view-model patterns; keep aggregation and geometry separate from rendering.
- **Testing — PASS**: Plan focused service, API, view-model and real-browser tests for complete, missing, ambiguous, overlapping, asynchronous, accessible and filtered cases.
- **Maintainability — PASS**: Extend existing modules and contracts, avoid duplicate distance computation or new dependencies, and document distance and score completeness semantics.
- **Reliability — PASS**: Keep prior fields and filters compatible, invalidate stale responses and resources, explicitly represent partial/unavailable data, and leave archives and persistent data unchanged.
- **Post-design gate — PASS**: Additive response properties and unchanged journeys need no migration or exception. The plan includes test, performance and documentation updates; participant-based outcomes remain measured separately.

## Project Structure

### Documentation (this feature)

```text
specs/006-visual-travel-insights/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/analytics.md
├── quickstart.md
└── tasks.md                       # generated later by /speckit-tasks
```

### Source Code (repository root)

```text
backend/src/
├── services/overviewService.js    # filtered score-pair aggregation
├── services/teamTravelService.js  # expose validated city coordinates
└── db/repositories/               # reuse existing filters and match/venue data
backend/tests/
├── unit/                          # goals and travel response behavior
└── integration/                   # additive API shape and filters
frontend/src/
├── api/                           # existing overview/team travel clients
├── components/                    # travel details, charts, country picker
├── utils/                         # goal, team-result and journey view models
├── views/                         # overview, team comparison and venues
└── styles/main.css                # visual hierarchy and responsive presentation
frontend/tests/                    # model and performance/browser regressions
specs/001-nations-league-analytics/contracts/openapi.yaml
README.md
```

**Structure Decision**: Extend existing services and views in place. Keep geometry derivation as a small pure frontend model and Leaflet overlay handling within the Venues view or a focused existing-pattern component; keep scoring aggregation on the backend. Reuse shared chart, filter, picker and lifecycle mechanisms.

## Implementation Phases

### Phase 0 — Research and baseline

Record the current prose baseline before changing presentation and use [research.md](./research.md) to resolve geometry, lifecycle, scoring, visualization, and accessibility decisions. The current baseline is 53 words; measure against the same team, data and inclusion rules after implementation.

### Phase 1 — Data and contract foundation

1. Extend the Overview aggregation with the additive matchday goal buckets in [contracts/analytics.md](./contracts/analytics.md), including nullable scores and a separate null-matchday bucket. Reuse the completed-match filter, and retain every existing field and result bucket.
2. Extend serialized travel venues with validated location fields taken from the same data used for distance calculations. Preserve existing ordering, completeness, calculations, error responses and all previous response properties.
3. Add focused service/API tests for score pairs, zero, partial and all-missing scores, unknown matchday, filters, upcoming fixtures, coordinates, zero-distance legs and unchanged error cases. Update the published OpenAPI contract.

### Phase 2 — Geographic travel

1. Remove travel fetching and presentation from the Overview team panel without removing its selector, independent filters or home/away analysis. Reuse the existing country picker and team travel client in Venues.
2. Build an ordered stop/leg view model using the journey response. Render only known legs; represent zero-distance and overlapping legs distinctly, show selected-leg and total distances, and provide keyboard-accessible detailed stops and reasons.
3. Manage a dedicated map layer and travel request version. Respond to selection, change, clear, failure and navigation by removing stale content; register cleanup before asynchronous setup can complete. Preserve venue marker selection, map wheel behavior, group history, tile-failure fallback and mobile layout.

### Phase 3 — Visual-first Overview

1. Add a goal trend and accessible values for known matchdays; separately expose unknown matchday, distinguish partial from complete, and leave gaps for unavailable values.
2. Retain the existing outcome-by-matchday and aggregate outcomes and tournament totals. Replace the home/away bar chart with two labelled non-bar visuals and accessible exact counts, explicitly identifying any unclassifiable matches.
3. Reduce visible explanatory prose using compact labels and progressive disclosure while retaining selection, units, estimate, completeness, errors, empty states and keyboard-accessible alternatives. Preserve independent tournament and team filters.

### Phase 4 — Verification and documentation

Update existing focused unit, integration and browser tests rather than deleting lifecycle or interaction coverage when travel moves. Validate the reference journeys and scoring, map overlay and races, keyboard/mobile use, 30% prose reduction, existing performance limits and tile failure. Update `README.md` and the published OpenAPI contract. Execute [quickstart.md](./quickstart.md), record results, and do not claim participant-based targets without real participants.

## Complexity Tracking

No constitution violations or exceptions.
