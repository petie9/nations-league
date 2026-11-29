# Quickstart: Overview Goal Distribution Charts

## Prerequisites

- Node.js 24.x and npm as required by the repository.
- Existing project dependencies installed.
- The checked-in `archive/` data; no database schema migration or archive
  import change is required.
- Browser checks require Chrome or Chromium; set `CHROME_PATH` if it is not in
  a standard location.

## Automated validation

Run the focused overview service, API, and model tests:

```powershell
node --test backend\tests\unit\overviewService.test.js backend\tests\integration\overview.test.js frontend\tests\overview.test.js
```

Run the Overview chart browser checks and production build:

```powershell
node --test frontend\tests\performance\teamGoalsTreemapBrowser.mjs frontend\tests\performance\goalsTrendBrowser.mjs
npm run build
```

Run the complete test suite and existing performance checks before completion:

```powershell
npm test
npm run test:performance
```

## Expected outcomes

- Unfiltered Overview goal totals agree with independent sums from all eligible
  completed matches.
- Team tiles are grouped by league and proportioned to team goals; the data
  table includes all eligible teams, including zero-goal totals.
- Each matchday's blue home-goal and green away-goal segments match the source
  scores; the accessible table contains the same values.
- A complete 0–0 score remains zero. Incomplete score pairs are excluded and
  explicitly disclosed rather than converted to zero.
- Unknown-matchday goal pairs remain represented in the chart and table.
- League, group, matchday, and date filters update both charts; empty results,
  errors, and navigation do not leave stale charts or values.
- Existing non-goal Overview panels continue to render and existing response
  fields remain available.

## Manual browser check

Start the API and frontend in separate PowerShell terminals:

```powershell
npm run dev:api
```

```powershell
npm run dev:web
```

Open the Vite URL and verify:

1. Overview has a league-grouped **Goals by team** treemap with a readable
   table of team totals.
2. **Goals by matchday** uses blue home and green away stacked columns and
   provides both series in its readable table.
3. Apply a league and matchday filter; both charts update to the filtered
   completed matches.
4. If incomplete score rows exist, confirm the note explains their exclusion;
   if an unknown matchday has valid scores, confirm its category remains
   visible.
5. Narrow the browser to mobile width and confirm labels/tables remain
   readable without page-level horizontal overflow.
