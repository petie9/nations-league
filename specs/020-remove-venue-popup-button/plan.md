# Implementation Plan: Remove Redundant Venue Popup Button

**Branch**: `palinew` (existing; feature directory `020-remove-venue-popup-button`) | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from [spec.md](./spec.md).

## Summary

Remove the redundant "View matches" button from stadium popup entries while retaining automatic selection, popup details, shared-location venue selection and all existing loading/error behavior. Adapt the popup layout and verify interactions in the existing browser suite.

## Technical Context

**Language/Version**: JavaScript, Node 24.
**Primary Dependencies**: Existing Leaflet, Vite, Playwright Core and Express; no new dependencies.
**Storage**: Existing SQLite/archive venue data; unchanged.
**Testing**: Node test runner and existing Chrome/Chromium browser fixture.
**Target Platform**: Desktop and mobile web browsers.
**Project Type**: Web application.
**Performance Goals**: Preserve existing dashboard and country-selection performance thresholds; no extra venue selection or request.
**Constraints**: Preserve accessible marker and list selection, shared-location identities, popup information and close control, error handling and stale-request protection.
**Scale/Scope**: One existing venue popup and its layout; no API or data changes.

## Constitution Check

- **Code quality**: PASS — remove redundant callback and unused styles; retain established selection logic.
- **Testing**: PASS — add focused browser regressions for core and edge cases, run relevant existing tests.
- **Maintainability**: PASS — reuse current UI and data flow; no dependencies.
- **Reliability**: PASS — retain selection, errors, empty states and stale-response handling.
- **Post-design recheck**: PASS — [research](./research.md), [data model](./data-model.md), and [contract](./contracts/venue-popup.md) introduce no exception.

## Project Structure

### Documentation (this feature)

```text
specs/020-remove-venue-popup-button/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/venue-popup.md
└── tasks.md
```

### Source Code

```text
frontend/src/views/venues.js
frontend/src/styles/main.css
frontend/tests/performance/venueWheelBrowser.mjs
frontend/tests/performance/browserFixture.mjs
```

**Structure Decision**: Change only the existing popup renderer and its styling. Extend existing browser tests; no backend changes or new packages.
