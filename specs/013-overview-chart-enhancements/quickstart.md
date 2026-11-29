# Quickstart: Overview Chart Enhancements

## Prerequisites

- Node.js `>=24 <25` and npm
- The repository's installed dependencies
- The existing tournament archive/SQLite setup used by the dashboard

## Build and Test

From the repository root:

```powershell
npm test
npm run build
npm run test:performance
```

## Manual Validation

1. Start the API and frontend in separate terminals with `npm run dev:api` and `npm run dev:web`.
2. Open the dashboard and inspect Overview at desktop and mobile widths.
3. Confirm the Voronoi chart shows additional codes where text fits; tiny cells retain their accessible team and goal details.
4. Open the embedded home/away comparison. Confirm the results table is gone and both doughnut charts show their completed-match totals and wins, draws, losses, and unknown counts, including zeroes.
5. Inspect the calendar: every date in its visible inclusive range appears once, zero days remain present, and the color legend is understandable without relying on color alone.
6. Hover and keyboard-focus calendar days to confirm the exact date and combined goals are available. Confirm that upcoming and incomplete-score matches do not contribute.
7. Change Overview filters and verify the calendar refreshes, clears stale values, and does not create page-level horizontal overflow on mobile.
8. Use a filter combination with no eligible dated completed scores and verify the calendar displays its empty state. Simulate an API error and verify old calendar/chart values are removed.

The expected `/api/v1/overview` additions and aggregation rules are specified in [contracts/overview-calendar.md](./contracts/overview-calendar.md); derived fields and eligibility rules are detailed in [data-model.md](./data-model.md).
