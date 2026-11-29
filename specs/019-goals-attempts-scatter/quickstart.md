# Quickstart: Validate Goals and Attempts

## Prerequisites

- Node.js 24, installed project dependencies, the checked-in archive and Chrome/Chromium. Set `CHROME_PATH` if required.
- Browser fixtures use an isolated in-memory database and serve the production build. See the [README](../../README.md) for ordinary local startup.

## Automated checks

Run from the repository root after implementation:

```powershell
node --test backend\tests\unit\overviewService.test.js backend\tests\integration\overview.test.js backend\tests\unit\teamHomeAwayService.test.js backend\tests\integration\teamHomeAway.test.js frontend\tests\overview.test.js frontend\tests\team-comparison.test.js
npm run build
node --test --test-concurrency=1 frontend\tests\performance\teamAttemptsGoalsBrowser.mjs frontend\tests\performance\overviewVisualBrowser.mjs frontend\tests\performance\teamComparisonResultsBrowser.mjs frontend\tests\performance\combinedAnalyticsBrowser.mjs frontend\tests\performance\venueResultsBrowser.mjs frontend\tests\performance\venueGroupGoalsBrowser.mjs frontend\tests\performance\dashboardBrowserPerformance.mjs
```

Add any new focused browser file to the command and existing browser suite. Service and integration tests must include exact source values, zero, duplicate coordinates, missing statistics rows, null/invalid/negative values, empty data, no-filter request behavior, API errors and unchanged filtered backend behavior. Browser tests must check shared-point discovery, pointer/touch/keyboard and accessible names/details, exact positions and axes, exclusion count, independent error states, responsive overflow and stale-response cleanup.

For broader regression, run `npm test` and `npm run test:performance`; preserve existing performance thresholds.

## Manual checks

1. Start the dashboard using the [README](../../README.md). In Overview, verify axes, snapshot scope, team details and exclusion notice against known team statistics. Inspect shared coordinates with pointer, touch and keyboard.
2. In Venues select a country with home and away matches across several matchdays. Verify no result filter controls remain and the totals/counts reflect all completed matches. Switch and clear countries; verify current results and existing map/journey/group insights.
3. Repeat at desktop and 390px, including browser accessibility-tree inspection, zero/missing data and error/empty fixtures. Check points, details and counts for clipping, overflow and stale data.

See the [API contract](./contracts/api.md), [presentation contract](./contracts/presentation.md) and [data model](./data-model.md) for expected behavior.
