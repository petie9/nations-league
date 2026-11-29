# Quickstart: Overview and Journey Display Cleanup

## Prerequisites

- Node.js `>=24 <25`
- Dependencies installed with `npm install`
- A working browser executable for Playwright checks (set `CHROME_PATH` if it is not installed at a detected path)

## Focused validation

Run the API/service, view-model, and journey-model tests:

```powershell
node --test backend/tests/unit/overviewService.test.js backend/tests/integration/overview.test.js frontend/tests/overview.test.js frontend/tests/team-travel.test.js
```

Expected results:

- The full-archive `teamGoals` totals remain the same when Overview filters are applied.
- Other Overview response values still honor their existing filters.
- Human-readable journey labels contain no bracketed match ID, while dates, venue/location text, ordering, and distances remain.

Build the frontend and run the focused browser checks:

```powershell
npm run build
node --test --test-concurrency=1 frontend/tests/performance/overviewVisualBrowser.mjs frontend/tests/performance/venueTravelBrowser.mjs
```

Expected results:

- The Overview shared filter form remains available for other charts.
- Goals by team remains unchanged after filters are applied to the other Overview charts.
- Journey details contain all route rows and distances without `[match <number>]` labels.

## Full validation

```powershell
npm test
npm run build
npm run test:performance
```

See [the display/API contract](./contracts/overview-journey.md) and [the data model](./data-model.md) for the exact behavior under test.
