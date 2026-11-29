# Quickstart: Matchday Results Trends

## Prerequisites

- Node.js 24.x and npm with project dependencies installed.
- The checked-in `archive/` data.
- Chrome or Chromium for browser checks; set `CHROME_PATH` if it is not
  installed in a standard location.

## Focused validation

Run the Overview model and Chart.js plugin unit tests:

```powershell
node --test frontend\tests\overview.test.js frontend\tests\chartFactory.test.js
```

Run the browser checks for Overview content and responsive behavior:

```powershell
node --test --test-concurrency=1 frontend\tests\performance\overviewVisualBrowser.mjs frontend\tests\performance\combinedAnalyticsBrowser.mjs
```

## Full validation

```powershell
npm test
npm run test:performance
npm run build
```

## Expected outcomes

- The existing completed-results visualization and its overall summary
  remain visible.
- A matchday win-trend visualization shows `homeWins + awayWins` for each
  matchday and the signed difference from the immediately preceding
  numbered matchday when that baseline is present.
- Positive, negative, and zero changes include explicit numeric signs or
  values, and unavailable comparisons display `N/A`; the accessible chart
  description includes the totals and changes.
- The first numbered matchday, an absent preceding matchday, and the unknown
  matchday display `N/A`; unknown results are not counted as wins.
- Changing Overview filters recalculates both the totals and changes from
  the filtered response. An unavailable baseline is not fetched or inferred.
- The Tournament totals heading, panel, table, and all five metric rows are
  absent.
- Empty/error/navigation states leave no stale trend values.
- The layout remains readable on mobile widths without horizontal page
  overflow.

## Manual browser check

Start the API and frontend in separate PowerShell terminals with
`npm run dev:api` and `npm run dev:web`, then inspect Overview:

1. Compare each matchday bar's total with the existing home-win and
   away-win counts.
2. Verify each available delta equals the current total minus the immediately
   preceding matchday total; verify unavailable comparisons show `N/A`.
3. Apply league, group, matchday, or date filters and confirm both charts
   update from the filtered results.
4. Confirm the Tournament totals card and its metrics are completely absent,
   while the existing results chart and overall summary remain.
5. Resize to a mobile viewport and verify labels remain legible without
   page-level horizontal overflow.
