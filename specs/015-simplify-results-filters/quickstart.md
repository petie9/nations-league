# Quickstart: Validate Simplified Results Filters and Charts

These are validation steps for **after implementation**, not evidence that the planned feature already exists.

## Prerequisites

- Node.js 24.x, installed project dependencies, and Chrome/Chromium. Set `CHROME_PATH` to the browser executable if the existing browser fixture cannot find it.
- The checked-in `archive` data. The browser fixture imports it into an in-memory database; the regular local server uses the configured database. See [README](../../README.md) for setup and local running instructions.

## Automated checks

From the repository root, after implementing the feature and updating affected tests:

```powershell
node --test frontend/tests/team-comparison.test.js frontend/tests/overview.test.js backend/tests/integration/teamHomeAway.test.js
npm run build
node --test --test-concurrency=1 frontend/tests/performance/teamComparisonResultsBrowser.mjs frontend/tests/performance/overviewVisualBrowser.mjs frontend/tests/performance/goalsTrendBrowser.mjs frontend/tests/performance/combinedAnalyticsBrowser.mjs frontend/tests/performance/dashboardBrowserPerformance.mjs
```

Expect all selected tests to pass. Browser tests should assert actual group-only and matchday filtering, exact role values (including zero and unknown), absence of removed controls/table, overview independence, clear/team-switch behavior, error and stale-response cleanup, and desktop/mobile usability. When an affected browser test has changed purpose, retain its unrelated meaningful assertions and performance thresholds. Run other affected explicit browser tests if applicable; run `npm test` and the existing performance suite when broader regression coverage is needed.

## Manual end-to-end checks

1. Start the API and frontend using the two commands in the README. Open Overview; verify no Tournament filters panel appears and all existing overview charts and summary display overall data.
2. In Home and away results, choose a team and a named group; apply without selecting a league or dates. Compare the Home and Away totals and wins/draws/losses/unknown against the team's completed matches in that group. Apply a matchday and repeat; clear and verify all groups and matchdays are restored.
3. Apply a group and matchday, change the team, and verify those applied selections remain active. Verify overview charts and summary do not change as team filters change.
4. Check a scope with no matches and one with missing scores using a test fixture: distinguish empty from all-unknown, show all five counts, and verify outcome counts sum to the role total. Confirm no separate result table exists.
5. Use keyboard navigation and a screen reader or browser accessibility tree to read each role and all counts without relying on color. Test at desktop and 390px mobile widths for readable text and no horizontal page overflow.
6. Exercise a failed results request and an out-of-order pair of filter requests in the browser fixture; confirm an explicit error and that previous or late results cannot appear as current.

Contract details: [results-interface.md](./contracts/results-interface.md); data invariants: [data-model.md](./data-model.md).
