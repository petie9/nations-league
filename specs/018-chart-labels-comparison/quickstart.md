# Quickstart: Validate Result Labels and Player Highlights

These are verification steps for the feature after implementation.

## Prerequisites

- Node.js 24, installed project dependencies, the checked-in archive and Chrome/Chromium. Set `CHROME_PATH` if the browser fixture does not find a browser.
- Browser fixtures use an isolated in-memory database and serve the production build. See the [README](../../README.md) for ordinary local startup.

## Automated checks

Run from the repository root after implementation:

```powershell
node --test frontend\tests\team-comparison.test.js frontend\tests\player-comparison.test.js
npm run build
node --test --test-concurrency=1 frontend\tests\performance\teamComparisonResultsBrowser.mjs frontend\tests\performance\combinedAnalyticsBrowser.mjs frontend\tests\performance\venueResultsBrowser.mjs frontend\tests\performance\playerComparisonBrowser.mjs
```

The focused player browser file is to be created during implementation and registered with the existing `test:performance` suite. Tests should verify exact four role counts on both diagrams, zero/small/unknown/large values, empty and unknown-only roles, count updates and stale-response protection, and preserve the prior filter and count assertions. For both player tables cover A and B winners, zero, unavailable values, true and equal-after-rounding ties, precision boundaries, negative values if supported, marker accessibility and selection changes. Check overlay bounds, label overlaps, page overflow and legibility at desktop and 390px.

If changes affect shared chart behavior or broader regression tests are needed, run `npm test` and `npm run test:performance`; preserve existing performance thresholds.

## Manual checks

1. Start the dashboard using the [README](../../README.md), open Venues and select a country with home and away completed matches. Verify that each doughnut itself shows all four exact counts without hover and no duplicate count list beneath it; match totals remain visible.
2. Apply another valid group or matchday and switch countries. Verify that counts match the current scope, and check a fixture with empty and unknown-only roles for the correct explanations and counts.
3. Open Player Comparison and select two different players. Check that the greater displayed value in each comparable row of each table has a light-green background and a non-color marker; tied and unavailable rows have no highlight. Change and clear selections and confirm stale marks disappear.
4. Repeat at desktop and 390px. Inspect that each label fits within its doughnut without overlap or clipping, table cells remain legible, and the page has no horizontal overflow. Use keyboard and a browser accessibility tree to verify role/country counts and greater-value indications without relying on pointer hover or color.

See the [presentation contract](./contracts/presentation.md) and [data model](./data-model.md) for exact expected states and numeric comparison rules.
