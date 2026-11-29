# Implementation Plan: Venue Journey Display and Consistency

**Branch**: `007-venue-journey-display` | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/007-venue-journey-display/spec.md`

## Summary

Remove sequence numbers from the selected team's journey markers and remove the duplicate ordered stop list from Journey Details, while retaining its From-To distance table. The existing backend journey response already contains the full final leg for both supplied examples; the Ukraine route's repeated Trnava visit has identical city coordinates and a valid 0.0 km leg. The UI work should preserve this row and make the map/table relationship clear without changing the REST API, database, distance rules, or venue browsing behavior.

## Technical Context

**Language/Version**: JavaScript ES modules, Node.js 24.x.

**Primary Dependencies**: Existing Express 5 API, better-sqlite3, Vite 7, Leaflet 1.9, Node.js built-in test runner, and Playwright Core; no new dependencies.

**Storage**: Existing SQLite match, team, and venue data. No persistent data or schema changes.

**Testing**: Focused backend journey unit/API tests, frontend journey model tests, the existing Playwright `venueTravelBrowser.mjs` checks, and Vite production build.

**Target Platform**: Existing Node.js service and modern desktop/mobile browsers.

**Project Type**: Existing web dashboard with a vanilla JavaScript frontend and REST API.

**Performance Goals**: No new requests or computation; preserve existing map, selection, and journey response performance.

**Constraints**: Keep current completed-match inclusion, ordering, approximate-city distances, partial/unavailable handling, and lifecycle cleanup. Remove only map stop-order labels and the redundant ordered stop list. Keep the From-To table and existing leg-selection controls. Preserve ordinary venue markers, selection, history, and map interactions.

**Scale/Scope**: One existing journey map presentation, one existing Journey Details component, and directly related tests. No image processing, image metadata, albums, API contract changes, migrations, or new features are in scope.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Code Quality — PASS**: Reuse the current journey model and rendering components; avoid duplicate route or distance logic.
- **Testing — PASS**: Extend focused tests for the map marker labels, removed list, retained table, last leg, zero-distance repetition, and unaffected selection behavior.
- **Maintainability — PASS**: Keep the current service/API contract and data model; limit changes to the existing view/component and their tests.
- **Reliability — PASS**: Continue using the service's complete ordered leg data, retain explicit unavailable legs, and preserve stale-request and navigation cleanup.
- **Post-design gate — PASS**: No new persistence, dependency, API shape, or architectural layer is introduced.

## Project Structure

### Documentation (this feature)

```text
specs/007-venue-journey-display/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   └── venue-journey-ui.md
└── quickstart.md
```

### Source Code (repository root)

```text
backend/src/
├── db/repositories/teamTravelRepository.js
└── services/teamTravelService.js
backend/tests/
├── unit/teamTravelService.test.js
└── integration/teamTravel.test.js
frontend/src/
├── components/teamTravel.js
├── utils/teamTravel.js
├── views/venues.js
└── styles/main.css
frontend/tests/
├── team-travel.test.js
└── performance/venueTravelBrowser.mjs
```

**Structure Decision**: Retain the current frontend/backend split. Journey data and calculations remain in the existing service and REST response; the presentation change belongs in the Venues view and journey details component. `contracts/venue-journey-ui.md` records the changed user-visible contract; the existing REST API contract remains unchanged.

## Phase 0 — Research

Repository research and local read-only database checks are recorded in [research.md](./research.md). The relevant stack is already present in the repository; the supplied image-handling requirements do not apply to this journey-display feature. No unresolved technology choices or external dependencies remain.

## Phase 1 — Design

- [Data model](./data-model.md): document the existing journey records and presentation invariants; no persisted entity changes.
- [UI contract](./contracts/venue-journey-ui.md): define marker, Journey Details, From-To table, and last-leg behavior.
- [Quickstart](./quickstart.md): list targeted automated checks and manual Hungary/Ukraine verification.

## Implementation Approach

1. Change only the selected-team journey overlay so stop markers have no ordinal or unknown-order text. Keep ordinary venue markers and map selection separate and unchanged.
2. Remove the redundant ordered stop `<ol>` from Journey Details. Keep the From-To table, leg selection controls, estimate caveat, status summary, and unavailable reasons.
3. Keep the existing API `blocks` and `legs` as the sole source for the map and table. Preserve a row for every service-provided leg, including the final Ukraine row from Trnava to Trnava at `0.0 km`.
4. Add focused browser assertions for unnumbered journey markers, absence of the stop list, retained From-To rows, and correct final leg. Add or refine a service regression for the repeated-location final leg only if existing coverage does not explicitly assert its last-row position.
5. Run the focused backend/frontend checks, the existing venue travel browser test, and the production build. Update user-facing documentation only if it currently describes the removed numbered map markers or stop list.

## Complexity Tracking

No constitution violations or exceptions.
