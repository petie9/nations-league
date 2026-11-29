# Quickstart: Overview Chart Cleanup

## Prerequisites

- Node.js 24.x and npm with project dependencies installed.
- The checked-in `archive/` data.
- Chrome or Chromium for the browser checks; set `CHROME_PATH` if it is not
  installed in a standard location.

## Focused validation

Run the Overview and chart-factory unit tests:

```powershell
node --test frontend\tests\overview.test.js frontend\tests\chartFactory.test.js
```

Run the browser checks for goal labels and Overview content:

```powershell
node --test --test-concurrency=1 frontend\tests\performance\goalsTrendBrowser.mjs frontend\tests\performance\overviewVisualBrowser.mjs
```

## Full validation

```powershell
npm test
npm run test:performance
npm run build
```

## Expected outcomes

- Overview has no Goals by team panel, chart, table, or team-goal-specific
  selector; shared filters remain available.
- The stacked Goals by matchday chart shows filtered home and away counts
  inside their respective columns, including the unknown-matchday category
  when it has complete scores.
- Neither Goals by matchday nor completed match results has a separate data
  table.
- The completed-results chart, results summary, and Tournament totals table
  remain present.
- The completed-results chart's data-derived description retains its
  matchday outcome counts for assistive technology.
- Incomplete scores remain excluded from goals and disclosed.
- Changing filters updates chart labels; empty, error, and navigation states
  leave no stale chart content.
- Layout remains readable at mobile widths without page-level horizontal
  overflow.

## Manual browser check

Start the API and frontend in separate PowerShell terminals with
`npm run dev:api` and `npm run dev:web`, then inspect Overview:

1. Confirm the Goals by team section is absent and shared filters remain.
2. Confirm home and away values appear inside the corresponding stacked
   matchday columns and the matchday table is absent.
3. Confirm the completed-results chart and summary remain without the
   Category/Home wins/Draws/Away wins table.
4. Confirm Tournament totals remains visible.
5. Apply filters and resize to mobile width; verify labels and empty states
   update without stale values or horizontal page overflow.
