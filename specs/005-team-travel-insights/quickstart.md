# Quickstart: validate team travel and tournament insights

## Prerequisites and setup

Use Node.js 24 and the existing dependencies. Install with `npm install` only if dependencies are missing. Chrome/Chromium is required for browser tests; set `CHROME_PATH` if it is not installed in a standard location. To run the live dashboard, import the archive with `npm run data:import`, then use `npm run dev:api` and `npm run dev:web` in separate terminals. The import refreshes the generated database; it does not change archive CSV files.

## Automated verification

Run the new focused journey service/API and frontend model/browser tests specified in [tasks.md](./tasks.md), plus the existing overview, team comparison and venue tests. Then run `npm test` and `npm run build`; run `npm run test:performance` to verify the existing 3-second initial render and 1-second filter targets. Fixture tests should use an in-memory database rather than modify the checked-in archive or persistent database.

1. Compare at least five team journeys, including ordinary long-distance legs, identical coordinates, a missing location and an ambiguous same-day order, against independently calculated spherical distances using the model in [data-model.md](./data-model.md). Verify individual displayed values and the total rounded after summing raw legs.
2. Verify fewer than two matches, all legs unavailable, and partially unavailable journeys display the correct empty, unavailable, or incomplete state. Unknown matches never produce invented adjacency; upcoming matches never form a leg.
3. Filter Overview by league, group, matchday and dates. Verify every outcome count by matchday and the totals against matching completed records; include missing matchday and unknown outcome fixtures and an empty filter result.
4. Verify changing the team updates its journey and home/away analysis; tournament filters and team-result filters remain distinct, and travel explicitly covers the full completed history. Verify loading/error states do not retain stale values.
5. In a browser with a scrollable page, issue 20 wheel/trackpad-equivalent gestures over the map, including both zoom limits; confirm the page scroll position does not change. Scroll outside the map and verify it moves. Check venue selection, keyboard controls, navigation, touch interaction and the tile-failure fallback.
6. Confirm the journey and result tables expose all relevant values without color or pointer-only interaction. Verify Overview, Venues and Player Comparison remain usable after navigation and repeated view switches.

## Usability check

Ask participants to select a team, find its total and longest measurable leg, and locate its home/away comparison. Record individual completion time and success; at least 90% must complete all three within two minutes. Record the participant count and outcomes rather than assuming this target is met.

See [analytics contract](./contracts/analytics.md) and [data model](./data-model.md) for precise response, ordering, and completeness rules.
