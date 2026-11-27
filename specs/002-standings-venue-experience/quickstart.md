# Quickstart: Standings and Venue Exploration

**Date**: 2026-11-27

## Prerequisites

- Node.js `>=24 <25`
- npm dependencies installed (`npm install` when the dependency installation is missing)
- The existing Nations League SQLite data or the archive-backed test fixtures

## Automated Validation

Run focused backend and frontend tests for the changed behaviors:

```powershell
node --test backend/tests/integration/overview.test.js backend/tests/integration/standingsHistory.test.js backend/tests/integration/venues.test.js backend/tests/unit/standingsHistoryService.test.js frontend/tests/standings.test.js frontend/tests/venues.test.js
```

Include team country-code, venue participation, and local flag coverage:

```powershell
node --test backend/tests/integration/teamHomeAway.test.js frontend/tests/teamFlags.test.js
```

Build the browser application:

```powershell
npm run build
```

Run the complete test suite before considering the feature finished:

```powershell
npm test
```

## Manual End-to-End Scenarios

1. Start the API and frontend in separate terminals with `npm run dev:api` and `npm run dev:web`.
2. Open Standings. Search/select `A1` without selecting a league; confirm League A context and that the reconstructed standings load. Repeat with `B2`; confirm League B context.
3. Confirm the Standings view has no "Final standings in the archive" table. Search for an unmatched group and confirm the no-results state can be cleared.
4. Open Venues. Use the map zoom controls and scroll-wheel zoom. Find a city with multiple stadium records; click its shared point and select each listed stadium. Confirm each detail panel shows only that stadium's matches.
5. Compare a stadium's outline segments with its completed match outcomes: green for a home win, red for a home loss, neutral for a draw. Confirm upcoming matches and records with missing scores add no segment.
6. Select a country by name and flag. Confirm every stadium hosting a completed match involving that team is highlighted regardless of home/away status; clear the selection and confirm the unfiltered map returns.
7. Confirm unavailable location, country, flag, and result data are not presented as known, and that map tile failure leaves the venue list usable.

## Contract Reference

See [API changes](./contracts/api-changes.md) for request compatibility and response fields, and [data model](./data-model.md) for derived venue and group behavior.

