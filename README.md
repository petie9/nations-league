# Nations League Analytics

An English-language analytics dashboard for the CSV data in `archive/`. Its
three views provide tournament and team analytics, approximate host-city
mapping with inline venue history and group-position charts, and a two-player
percentile comparison.

## Requirements

- Node.js 24.x and npm
- A modern desktop or mobile browser
- Internet access for OpenStreetMap map tiles; the analytics data and charts
  are local

## Install and import

From the project root:

```powershell
npm install
Copy-Item .env.example .env
npm run data:import
```

`.env` is optional when using the checked-in defaults. The import reads the
CSV files without modifying them and transactionally refreshes
`data/nations-league.sqlite`. Run it again after changing the archive.

The import report lists accepted, skipped, and rejected rows for each file.
Consolidated summary CSVs supply the team and player entities. Optional
`teams_latest.csv` and `players_latest.csv` category rows are validated and
reported as skipped rather than being counted as extra teams or players.
Invalid category keys, blank IDs, and unknown categories are reported as
rejected.

## Run locally

Open two terminals in the project root:

```powershell
# Terminal 1: API
npm run dev:api
```

```powershell
# Terminal 2: Vite frontend
npm run dev:web
```

Open the local URL printed by Vite. To run the production build locally:

```powershell
npm run build
npm start
```

The Express server serves the built frontend and API on the configured port.
Import the archive before starting the API.

## Configuration

Copy `.env.example` to `.env` to override:

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | Express API and production server port |
| `ARCHIVE_DIR` | `./archive` | Source CSV directory |
| `DATABASE_PATH` | `./data/nations-league.sqlite` | Generated SQLite file |
| `MAP_TILE_URL` | OpenStreetMap tile URL | HTTP(S) tile template used by the venue map |

Relative filesystem paths resolve from the project root. Vite proxies `/api`
to the configured `PORT`; `VITE_API_TARGET` can override the proxy target when
the API runs on a separate host.

## Data and map limitations

- The expected archive snapshot contains 104 completed matches, 52 upcoming
  fixtures, 54 teams, 54 standings rows, and 1,468 consolidated players.
- Blank numeric values remain unavailable (`NULL`), not zero. Import rules
  and source observations are documented in
  [data-cleaning.md](./specs/001-nations-league-analytics/data-cleaning.md).
- Player summaries do not provide match-level home/away performance. The
  dashboard does not invent a player home/away split.
- Matchday positions are reconstructed from completed results using points,
  goal difference, goals scored, and team name. They are labeled as
  reconstructions rather than official historical snapshots.
- Overview shows a country-level Voronoi goal distribution alongside the
  existing matchday goal and completed-result charts. Goals by team shows
  overall totals for all completed matches with known scores; Overview has
  no tournament filter panel. The chart sizes
  countries by goals and exposes country totals through chart labels and its
  accessible description. Select a country in Venues to see a streamgraph for
  that country's group; it includes only that group's teams, with exact
  matchday values available from each keyboard-focusable layer. Unknown
  matchday goals are disclosed but not plotted. The Tournament totals panel
  is not shown. Incomplete scores are disclosed rather than counted.
  Player comparison retains original values and percentiles in accessible
  tables. A light-green cell and triangle mark the greater displayed value
  in each comparable row; equal or unavailable values are not highlighted.
- The Overview attempts/goals scatter plot compares aggregate team-statistics
  snapshot totals, not per-match values. Focus, hover or tap a point for exact
  team values in a temporary popup. Dark-green, same-size markers represent
  shared positions; the popup shows every team, including teams at very close
  positions. Move away, tap outside, or press Escape to dismiss it. Long axis maxima may be
  abbreviated; an approximation is marked with ≈ and the exact value remains
  accessible. Missing or invalid values are excluded and counted.
- Team travel uses all completed matches, independent of filters. It sums
  great-circle distances between consecutive venues using approximate
  host-city coordinates, not actual routes or stadium locations. Missing
  locations and uncertain match ordering produce unavailable legs and a
  clearly labeled partial total; they are never bridged or counted as zero.
  Select a country in Venues to show its journey locations, selectable legs,
  and total on the map; Journey Details provides the ordered From-To table
  with dates and exact leg values, without internal match ID labels.
- Match-level goal-scoring-method categories are not available in the match
  archive. Player summary goal categories are available separately.
- The Venues view lets users browse participating countries or type part of a
  country name. Suggestions and the selected value show the country name only
  (no code or flag). Selecting a country highlights venues where that team
  played a completed match, shows its group's reconstructed matchday-position
  line chart, and displays goals by matchday for every team in that group.
  Both charts retain all teams in the group and have no accompanying data
  tables; there is no separate Standings view.
- The same Venues country selection also displays home and away completed
  match results across all groups and matchdays, including unknown groups and
  matchdays, without result-filter controls.
  Each role shows its match total and win, draw, loss, and unknown counts
  inside its doughnut chart, including zero counts. Matches with an unknown
  result or missing scores are counted as unknown. Roles with no matches or
  only unknown outcomes show their counts with an explanatory message instead.
- The ordinary geographic map marks venues with selectable points. Each point
  has one ring segment per completed match with both scores: green for a home
  win, gray for a draw, and red for a home loss. Its center shows the distinct
  group codes played there, while accessible marker details list every code
  and the home win/draw/loss counts. These colors always describe the home
  team's result and do not change with the selected country.
- The archive has no stadium coordinates. Venue map points use approximate
  city-level coordinates from the static lookup; they are not stadium
  locations. Unmapped locations remain unavailable. Wheel gestures over the
  map zoom it without scrolling the surrounding page; wheel gestures outside
  the map scroll the page normally. The map supports zoom;
  separate stadiums at shared coordinates remain individually selectable.
  Tiles are provided by OpenStreetMap, and the map displays its attribution.
- Map tile access requires a network connection. Venue match history and other
  analytics remain available if map tiles cannot load.

## Project layout

- `backend/src/`: Express API, SQLite schema/repositories, services, and CSV
  ingestion
- `frontend/src/`: vanilla JavaScript views, API clients, chart components,
  and styles
- `archive/`: source CSVs (read-only)
- `data/`: generated SQLite database
- `specs/001-nations-league-analytics/`: specification, API contract, data
  model, cleaning rules, quickstart, and task list
- `specs/003-standings-venue-integration/`: prior country-selection and
  Venues chart integration design and implementation record

## Validation

```powershell
npm test
npm run test:performance
npm run build
```

The performance check rebuilds the frontend, imports the checked-in archive
into a temporary in-memory database, and runs headless Chrome/Chromium browser
checks for the combined view, map travel, goals, and map scrolling. It verifies the initial
dashboard render is under 3 seconds and a country result update is under 1
second. If Chrome is not at a standard install path, set `CHROME_PATH` to its
executable. The automated tests never write to the generated database or
source archive.

In the local browser walkthrough, verify all three navigation views, team
travel, unrestricted country results and the Overview scatter plot, both
independently filtered player selectors, chart value alternatives, and venue
match history displayed in place. A blocked tile layer must leave venue history
available; there is no standalone Matches or Standings view.
