# Quickstart: Validate Completed-Match Result Filters

These steps describe verification **after implementation**, not evidence that the planned feature already exists.

## Prerequisites

- Node.js 24.x, installed project dependencies, and Chrome/Chromium. Set `CHROME_PATH` if the existing browser fixture cannot locate the browser.
- The checked-in `archive` data. Browser fixtures import it into an in-memory database; see [README](../../README.md) for normal local setup.

## Automated checks

From the repository root, after implementing the feature and updating the affected tests:

```powershell
node --test backend\tests\integration\teamHomeAway.test.js frontend\tests\team-comparison.test.js
npm run build
node --test --test-concurrency=1 frontend\tests\performance\combinedAnalyticsBrowser.mjs frontend\tests\performance\venueResultsBrowser.mjs frontend\tests\performance\teamComparisonResultsBrowser.mjs frontend\tests\performance\overviewVisualBrowser.mjs frontend\tests\performance\dashboardBrowserPerformance.mjs frontend\tests\performance\venueGroupGoalsBrowser.mjs frontend\tests\performance\venueTravelBrowser.mjs
```

Include any new focused choice-model test in the first command. All tests must pass. Use fixture data with different groups and matchdays, unfinished matches, unknown group/matchday and missing scores. Compare available pairs and both role counts with the underlying eligible matches; test duplicate values, no completed matches, invalid/tampered input, draft versus applied scope, country switches and resets, clear, failure, late responses, cleanup, keyboard access and 390px mobile layout. Update tests formerly using arbitrary matchday `99` or irrelevant groups to use appropriate fixtures, preserving their isolation, error and race assertions. Retain existing performance thresholds. Run `npm test` and `npm run test:performance` when broader regression coverage is needed.

## Manual end-to-end checks

1. Start the API and frontend as described in the README. Open Venues. Before selecting a country, confirm a prompt and no country-specific options or results.
2. Select a country with completed matches. Verify group choices and matchdays correspond to its completed matches only, including matches in either role, and that upcoming-only values cannot be chosen.
3. Choose a group and matchday, then apply. Confirm both roles' exact counts against the eligible matches. Change the draft group and verify its matchdays update and an invalid draft matchday clears; the displayed applied scope and results do not change until Apply.
4. Switch to a country with valid retained choices, then to one where the group or matchday is unavailable. Confirm valid choices remain, invalid choices reset in the specified order, and each reset is communicated. Edit and clear the picker; no previous country's choices or values should appear as current.
5. Clear result filters. Confirm All groups and All matchdays apply without changing the country, map, journey, group charts, or Overview. Check empty-role and missing-result fixtures where available.
6. Simulate a choice-loading error and delayed country/result responses; confirm visible errors, no stale choices/results, and continued use of other venue insights. Use keyboard navigation and a browser accessibility tree at desktop and 390px mobile widths; verify no horizontal page overflow.

Contract and state details: [result-filter-options.md](./contracts/result-filter-options.md) and [data-model.md](./data-model.md).
