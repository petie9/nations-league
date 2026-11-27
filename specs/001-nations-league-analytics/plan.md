# Implementation Plan: Nations League Analytics Dashboard

**Branch**: `001-nations-league-analytics` | **Date**: 2026-11-26 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-nations-league-analytics/spec.md`

## Summary

Build a fully English-language, read-only analytics dashboard over the supplied
UEFA Nations League CSV archive. Use Vite with vanilla JavaScript for the
frontend, Node.js and Express for a REST API, and SQLite for normalized local
data. Import and validate the archive into SQLite. Keep five navigation views:
Overview, Standings, Venues, Teams, and Player Comparison. Reconstruct group
rankings by matchday from completed match records, limit team analysis to
home/away wins, draws, and losses, and compare two players with a radar chart.
Venue match histories remain inline in the venue view; there is no standalone
match explorer. Use Chart.js for accessible charts and Leaflet for the venue
map. The source archive has city and country but no coordinates, so venue
locations must be approximate host-city points, clearly identified as such.

The supplied image-storage, album, thumbnail, and EXIF notes do not apply to
this sports-analytics feature and are excluded.

## Technical Context

**Language/Version**: JavaScript ES modules; Node.js 24 LTS

**Primary Dependencies**: Vite, Express 5, better-sqlite3, csv-parse, Chart.js,
and Leaflet. No frontend framework.

**Storage**: Local SQLite database at a configurable path; source CSVs remain
read-only under `archive/`.

**Testing**: Node.js built-in `node:test`; unit tests for parsing, ranking,
W-D-L aggregation, and player percentiles; integration tests using temporary
SQLite databases and the REST API; and a Playwright Core browser performance
check launched against an installed Chrome/Chromium executable.

**Target Platform**: Local Node.js application used in a modern desktop browser;
the map baselayer requires network access, while the match and statistical data
is local.

**Project Type**: Full-stack web application with separate frontend, backend,
database, and data-ingestion modules.

**Performance Goals**: On the supplied snapshot (156 fixtures and 1,468
consolidated players), render the initial overview in under 3 seconds and
complete common local filters in under 1 second on a typical development
computer. The repeatable browser check measures the chart-rendered view and a
filter update; external map tiles are excluded.

**Constraints**: Use only archive-supported statistics; keep missing metrics
distinct from zero; do not infer player home/away statistics; do not claim exact
stadium coordinates. Geocode host cities from a bundled, source-attributed
lookup rather than a runtime bulk-geocoding service. Show map attribution and
make the tile endpoint replaceable. Configure the API port, archive path,
database path, and map tile URL through environment variables. Keep the CSV
archive unmodified.

**Scale/Scope**: Single-user local tournament snapshot: 104 completed matches,
52 upcoming fixtures, 54 teams, 1,468 consolidated players, 54 standings, and
66 unique stadium/city/country venue keys across 64 host city/country pairs in
the completed-match data. Historical standings are reconstructed with
three-points-for-a-win, one-for-a-draw, then goal difference, goals scored, and
team name as tie-break criteria; they are labeled as reconstructed rather than
official snapshots. Player radar values are per-metric percentiles with raw
values available in a table or tooltip. No accounts, source-data editing, live
feeds, predictions, standalone match exploration, or image processing.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Plan |
|-----------|------|------|
| Code Quality | PASS | Use clear module and symbol names, small focused functions, existing JavaScript conventions, and shared metric helpers rather than duplicate calculations. |
| Testing | PASS | Test CSV parsing, reconstructed ranking tie-breaks, home/away W-D-L, player percentile edge cases, SQLite imports, API behavior, and measured browser thresholds. |
| Maintainability | PASS | Keep frontend, API, database access, and ingestion separate; use a small dependency set; document data assumptions and complex calculations. |
| Reliability | PASS | Validate archive columns and input filters, report import and API errors centrally, use transactions for imports, preserve original CSVs, and distinguish missing from zero. |

No constitution violations are identified. The post-design gate remains PASS;
no exception or complexity justification is required.

## Project Structure

### Documentation (this feature)

```text
specs/001-nations-league-analytics/
├── plan.md
├── research.md
├── data-model.md
├── data-cleaning.md
├── quickstart.md
├── contracts/
│   └── openapi.yaml
├── checklists/
│   └── requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── api/
│   │   ├── middleware/
│   │   └── routes/
│   ├── config/
│   ├── db/
│   │   ├── migrations/
│   │   └── repositories/
│   ├── ingestion/
│   ├── services/
│   └── server.js
└── tests/
    ├── integration/
    ├── performance/
    └── unit/
frontend/
├── index.html
├── src/
│   ├── api/
│   ├── components/
│   ├── styles/
│   ├── utils/
│   ├── views/
│   └── main.js
└── tests/
    └── performance/
data/
└── nations-league.sqlite  # generated local database; never replaces archive CSVs
archive/                   # existing read-only source data
README.md                  # installation, configuration, and run instructions
.env.example               # documented optional local settings
package.json
```

**Structure Decision**: Use a single npm-managed repository with distinct
`frontend/`, `backend/`, and generated `data/` areas. Frontend modules own
rendering, filters, and chart interactions; backend services own standings
reconstruction, W-D-L aggregation, player comparison, and validation;
repositories own SQLite queries; ingestion owns CSV parsing and population.
Vite proxies `/api` to Express during development; Express serves the built
frontend and API from one origin in production. The database is a persistence
boundary, not a separate network service. Do not add a standalone match
explorer or image-processing directory.

## Complexity Tracking

No constitution violations; no additional complexity justification is required.
