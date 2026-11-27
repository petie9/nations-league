# Quickstart: Nations League Analytics Dashboard

This guide describes the expected end-to-end validation after implementation.
Commands assume the repository includes the planned npm scripts.

## Prerequisites

- Node.js 24 LTS and npm.
- The project archive CSVs under `archive/`.
- A modern desktop browser.
- An installed Chrome/Chromium executable for the browser performance check.
- Network access for the configurable map tile layer; analytics data is local.

## Install and Configure

1. From the repository root, install the npm dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env` if local overrides are needed. Supported
   settings include the API port, archive directory, SQLite database path, and
   map tile URL. Defaults must work with the checked-in archive.

3. Import the data:

   ```sh
   npm run data:import
   ```

   The command must report successful row totals and leave source CSV files
   unchanged. The expected snapshot has 104 completed matches, 52 upcoming
   fixtures, 54 standings, 54 teams, and 1,468 consolidated players.

## Run the Application

1. Start the API in one terminal:

   ```sh
   npm run dev:api
   ```

2. Start the Vite frontend in a second terminal:

   ```sh
   npm run dev:web
   ```

3. Open the local URL printed by Vite. Verify the only navigation views are
   Overview, Standings, Venues, Teams, and Player Comparison, with all labels
   and accessible chart descriptions in English.

## Validate Key Flows

1. Verify Overview contains no completed-match, upcoming-fixture, or
   completed-goal KPI cards.
2. Select a league and group in Standings. Verify the line chart shows
   reconstructed team positions across completed matchdays, with first place
   at the top. Confirm its label states that rankings are reconstructed, not
   official historical snapshots. Check the tie-break order against the
   completed match results: points, goal difference, goals scored, then team
   name.
3. In Teams, select a team and compare grouped home-versus-away wins, draws,
   and losses. Confirm no other team metric visualization is shown and that
   the accessible values match completed matches under the active filters.
4. In Player Comparison, select two distinct players. Change country and
   position filters independently for either selector. Confirm the radar
   compares the supported goals, assists, attempts, completed passes, tackles,
   and saves metrics using 0–100 percentiles; raw values remain accessible,
   while unavailable source metrics are never plotted as zero.
5. In Venues, select a venue and confirm its completed match history appears
   within the venue view, including the teams and result. The archive has 66
   unique stadium/city/country venue keys across 64 host city/country pairs but
   no coordinates. Markers must be described as approximate city locations;
   unverified cities must not receive a point.
6. Confirm there is no standalone Matches navigation item. Disable or block
   map tiles and verify that a clear tile error is shown while venue match
   details and non-map analytics remain available.
7. On a documented development computer, verify initial local view rendering
   in under 3 seconds and a common filter update in under 1 second, excluding
   external map-tile response time.

## Automated Checks

```sh
npm test
npm run build
npm run test:performance
```

Tests must cover BOM-aware CSV parsing, null-vs-zero handling, imports and
duplicate-match resolution, matchday ranking and tie-break edge cases, team
home/away W-D-L aggregation, player percentile ties and null metrics, API
validation/error responses, and approximate/unavailable venue locations.
Integration tests use a temporary SQLite database and must not modify the
archive or the developer's populated database. The performance command must
measure chart rendering and a filter update using an installed Chrome or
Chromium browser; external tile timing is excluded.
