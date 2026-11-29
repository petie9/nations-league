# Quickstart: validate visual travel and tournament insights

## Prerequisites

Use Node.js 24 and the existing dependencies. Install with `npm install` only when dependencies are missing. Browser tests require Chrome/Chromium; set `CHROME_PATH` if it is not in a standard location. For manual use, import the archive with `npm run data:import`, then run `npm run dev:api` and `npm run dev:web` in separate terminals. The import refreshes the generated database, not the source archive.

The automated fixtures use an in-memory database; do not modify archive files or the persistent database to exercise edge cases. Contract and data details are in [analytics.md](./contracts/analytics.md) and [data-model.md](./data-model.md).

## Automated checks

Run the focused existing test files together, including any directly related new tests created during implementation:

```powershell
node --test backend\tests\unit\overviewService.test.js backend\tests\unit\teamTravelService.test.js backend\tests\integration\overview.test.js backend\tests\integration\teamTravel.test.js frontend\tests\overview.test.js frontend\tests\team-comparison.test.js frontend\tests\team-travel.test.js frontend\tests\venues.test.js
```

Then run the existing complete checks:

```powershell
npm test
npm run build
npm run test:performance
```

The performance command rebuilds the frontend and runs API and real-browser checks. It must preserve the existing under-3-second initial render and under-1-second common local filter targets. Adapt and retain the existing delayed-navigation and wheel regressions when moving travel into Venues; add any new browser files to the command.

Verify these cases with fixture-based tests and real-browser interactions:

1. **Travel correctness**: Compare at least five team journeys against independent spherical distances, including shared coordinates, missing location and uncertain order. Check every known leg and the total rounded after summing raw legs; check that unknown legs never become connections or zeroes.
2. **Map and lifecycle**: Select, change, clear, and rapidly change countries. Confirm numbered stops and individually selectable known legs, including zero-length and overlapping legs, match the journey response. Delay responses, clear or navigate away, and confirm no stale layer, details, or detached-map creation appears. Verify venue markers, history, group chart, map zoom/wheel behavior and outside scrolling still work.
3. **Goal data**: Across at least three matchdays and multiple groups, independently sum both scores of matching completed matches. Include 0-0, one missing score, both missing scores, unknown matchday, upcoming fixtures, one-matchday and empty filters. Check exact bucket values, completeness counts, separate unknown matchday, and filters for league, group, matchday and dates.
4. **Overview presentation**: Inspect default, filtered, selected-team, empty, incomplete and error states on desktop and mobile. No Overview bar charts may appear. Verify home/away wins, draws, losses and any unclassifiable matches, outcome counts by matchday and overall, and tournament totals remain obtainable with independent filters.
5. **Accessibility and failure**: With a keyboard and nonvisual value alternatives, find all stops, dates, distances, missing reasons, totals, goals and outcome values without color alone. Block map tiles and verify journey details, venue match history, and errors remain available. Confirm failures and pending requests never show the previous team or filter as current.

## Measure default explanatory prose

For SC-004 use the same unfiltered archive and Albania selected in the team result area and the Venues country picker. At 1200 × 600, before implementation the default-visible explanatory paragraphs total **53 whitespace-delimited words**: tournament introduction 12, team introduction 18, team-result explanatory status 9, and travel estimate note 14. See [research.md](./research.md) for the recorded baseline and inclusion rules.

After implementation, count the corresponding default-visible explanatory paragraphs across Overview and the selected travel area, including the estimate caveat and nonnumeric explanatory status. Exclude headings, controls, metric/count summaries, loading/error/empty states, and details hidden until requested. Record the text and counts; the total must be **37 words or fewer**. Do not remove essential units, estimate or completeness labels, or keyboard-accessible detail to reach the target. Re-establish the baseline if the source or fixture changes before implementation.

The automated browser measurement at 1200 × 600, using the unfiltered archive and Albania, found:

- Tournament introduction: “Explore tournament results and team home and away performance.” — 9 words.
- Team introduction: “Completed results by venue role.” — 5 words.
- Travel estimate caveat: “Estimated city-to-city distances, not actual routes.” — 6 words.

The total is **20 words**, down from 53 (approximately **62%**). There was no additional nonnumeric explanatory status in this state. `overviewVisualBrowser.mjs` verifies the 37-word limit.

## Participant usability check

Ask participants to select a country in Venues, identify its total and one leg distance, and find goals for a named matchday in Overview. Record each person's completion time, success and whether they describe the presentation as easy to scan. Record participant count and evidence: at least 90% must complete all tasks within two minutes and at least 80% must find it easy to scan. Do not report either target as passed without actual participant results.

No participant sessions have been conducted; both participant-based targets remain unverified.
