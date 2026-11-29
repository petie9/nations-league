# Quickstart: Validate Venue Results Charts and Simplified Filters

These are validation steps for **after implementation**, not evidence that the planned feature already exists.

## Prerequisites

- Node.js 24.x, installed project dependencies, and Chrome/Chromium. Set `CHROME_PATH` to the browser executable if the existing browser fixture cannot find it.
- The checked-in `archive` data. Browser fixtures import it into an in-memory database; the regular local server uses the configured database. See [README](../../README.md) for setup and local running instructions.

## Automated checks

From the repository root, after implementing the feature and updating affected tests:

```powershell
node --test frontend/tests/team-comparison.test.js frontend/tests/overview.test.js backend/tests/integration/teamHomeAway.test.js
npm run build
node --test --test-concurrency=1 frontend/tests/performance/teamComparisonResultsBrowser.mjs frontend/tests/performance/venueResultsBrowser.mjs frontend/tests/performance/overviewVisualBrowser.mjs frontend/tests/performance/goalsTrendBrowser.mjs frontend/tests/performance/combinedAnalyticsBrowser.mjs frontend/tests/performance/dashboardBrowserPerformance.mjs frontend/tests/performance/venueGroupGoalsBrowser.mjs frontend/tests/performance/venueTravelBrowser.mjs
```

Expect all selected tests to pass. Browser coverage should verify a single shared picker, selected/changed/cleared/edited countries, group and matchday filtering, exact values including zero and unknown, absence of removed controls/table, isolation of existing venue insights, error and late-response handling, and desktop/mobile accessibility. Retain meaningful unrelated assertions and existing performance thresholds when adapting tests. Run other affected explicit browser tests if applicable; run `npm test` and the existing performance suite when broader regression coverage is needed.

## Manual end-to-end checks

1. Start the API and frontend using the two commands in the README. Open Overview; verify no Tournament filters panel or Home and away results section exists and remaining charts and summary show overall data.
2. Open Venues. Before selecting a country, verify the result prompt appears with no previous values. Select a country once using `Search for a country`; verify its map highlights, journey, group charts, and both role results correspond to that country, without another team selector.
3. Apply a group and optionally a matchday; compare both roles' total and four outcome counts with the selected country's eligible completed matches. Verify there are no league or date fields. Clear result filters and confirm the country remains selected and all groups/matchdays are restored.
4. Apply filters, switch to another country and confirm the filters remain applied. Edit and clear the picker: both actions must remove old result values. Confirm result filtering does not change the map, journey or group charts.
5. Use a test fixture with no eligible matches and one with missing scores. Check role-specific empty versus all-unknown states and verify the outcome counts sum to the total; no separate results table should appear.
6. Exercise a failed results request and an out-of-order pair of country/filter requests in the browser fixture; check the error, absence of stale values and continued availability of other venue insights.
7. Use keyboard navigation and a screen reader or browser accessibility tree to read each role and all counts without relying on color. Test at desktop and 390px mobile widths for readable controls and no horizontal page overflow.

Contract details: [venue-results-interface.md](./contracts/venue-results-interface.md); data invariants: [data-model.md](./data-model.md).
