# Implementation Plan: Standings and Venue Exploration

**Branch**: Not created (workspace is not a Git repository) | **Date**: 2026-11-27 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-standings-venue-experience/spec.md`

## Summary

Remove the archived final-standings table and let a user find reconstructed standings by group code alone. Extend the existing venue and team responses so the Leaflet view can zoom, show distinct stadiums sharing approximate coordinates, draw per-match home-outcome outlines, and highlight venues for a selected national team. Reuse the current Vite/vanilla-JavaScript frontend, Express API, SQLite records, Leaflet dependency, and Node test suite; no new runtime dependency or schema migration is expected.

## Technical Context

**Language/Version**: JavaScript ES modules; Node.js `>=24 <25`; browser JavaScript (ES6+)

**Primary Dependencies**: Vite 7, Express 5, better-sqlite3 12, Leaflet 1.9; dependencies already exist in `package.json`

**Storage**: Existing SQLite database; standings, teams, matches, and venues tables

**Testing**: Node.js built-in `node:test` unit and integration tests; Vite production build

**Target Platform**: Existing browser-based dashboard and Node.js API

**Project Type**: Web application with separate frontend and backend

**Performance Goals**: Render standings and venue interactions with a bounded number of API requests; do not issue one request per venue or match marker

**Constraints**: Preserve existing API consumers that send both league and group; do not claim approximate city coordinates are stadium-precise; use completed matches with known scores for outcome segments and team venue highlights; add no image-processing or album functionality

**Scale/Scope**: Current archive contains 14 unique group names and 54 national teams; venue locations may be shared because they represent approximate host-city coordinates

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Code Quality**: PASS. Extend the existing service, API, view, and utility modules; keep data shaping and rendering responsibilities separate.
- **II. Testing**: PASS. Add focused unit and API integration coverage for group-only lookup, outcome aggregation, shared-coordinate selection, flags, and team highlighting; run the affected tests and build.
- **III. Maintainability**: PASS. Reuse the existing SQLite schema, REST routes, Leaflet map, and Node test conventions; do not add a parallel architecture or duplicate map data requests.
- **IV. Reliability**: PASS. Preserve the existing combined league/group API behavior, handle unknown groups and absent data explicitly, and do not infer missing locations, scores, or flags.
- **Scope**: PASS. The supplied Vite/vanilla-JavaScript, Node/Express, SQLite, npm, and testing context matches the project. Image storage, thumbnails, EXIF extraction, and albums are unrelated and excluded.

## Project Structure

### Documentation (this feature)

```text
specs/002-standings-venue-experience/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-changes.md
└── tasks.md              # Created by /speckit-tasks
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── api/routes/index.js
│   ├── services/
│   │   ├── overviewService.js
│   │   ├── standingsHistoryService.js
│   │   ├── teamHomeAwayService.js
│   │   └── venueService.js
│   └── db/                # Existing schema and repositories; no migration planned
└── tests/
    ├── integration/
    │   ├── overview.test.js
    │   ├── standingsHistory.test.js
    │   └── venues.test.js
    └── unit/
        └── standingsHistoryService.test.js

frontend/
├── src/
│   ├── api/
│   │   ├── overview.js
│   │   ├── teams.js
│   │   └── venues.js
│   ├── components/
│   │   └── filters.js
│   ├── utils/
│   │   └── venues.js
│   ├── views/
│   │   ├── standings.js
│   │   └── venues.js
│   └── styles/main.css
└── tests/
    ├── standings.test.js
    └── venues.test.js
```

**Structure Decision**: Keep the established single-repository web-application layout. Backend services provide group resolution and venue/team metadata; frontend API clients and view utilities consume those records; views remain responsible for interaction and rendering. Add tests beside the existing backend integration/unit and frontend node:test suites.

