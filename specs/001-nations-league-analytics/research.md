# Research: Nations League Analytics Dashboard

## Decisions

### Runtime and frontend

- **Decision**: Target Node.js 24 LTS and use Vite's vanilla JavaScript template.
- **Rationale**: Node.js identifies LTS releases as suitable for production.
  Vite supports vanilla JavaScript and requires Node 20.19+ or 22.12+, so Node
  24 LTS satisfies its current engine requirement and is available in the
  development environment.
- **Alternatives considered**: A Current/EOL Node release is not appropriate
  for the app's documented baseline. A frontend framework is explicitly
  excluded by the request.
- **Sources**: [Node.js release schedule](https://nodejs.org/en/about/previous-releases),
  [Vite getting started](https://vite.dev/guide/)

### REST API and database access

- **Decision**: Use Express 5 for read-only JSON endpoints and
  `better-sqlite3` for the local SQLite database. Keep API routes, domain
  calculations, repositories, and database setup in separate modules.
- **Rationale**: Express documents method-based routing and centralized error
  propagation. Node's `node:sqlite` exists in Node 24, but remains marked
  experimental there; `better-sqlite3` avoids adopting that experimental
  built-in API for this plan. A synchronous SQLite API is adequate for the
  small, local, read-heavy snapshot.
- **Alternatives considered**: Node's built-in SQLite API would avoid a
  dependency but is not yet a stable API in the supported Node 24 runtime.
  A remote SQL service would add operational complexity without a need in the
  single-user local scope.
- **Sources**: [Express routing](https://expressjs.com/en/guide/routing/),
  [Express error handling](https://expressjs.com/en/guide/error-handling.html),
  [Node.js SQLite API](https://nodejs.org/api/sqlite.html),
  [better-sqlite3](https://github.com/WiseLibs/better-sqlite3)

### CSV import and validation

- **Decision**: Use `csv-parse` with object-column parsing and BOM detection.
  Validate headers and row values before writing to SQLite; map blank numeric
  fields to SQL NULL, not zero. Import related tables in a transaction and
  report invalid rows.
- **Rationale**: The archive README identifies UTF-8 with BOM, and the CSV
  parser documentation recommends enabling BOM handling for UTF-8 data.
  Transactional import avoids leaving a partially refreshed analytics
  database after a parse or validation failure.
- **Alternatives considered**: A hand-written CSV parser is smaller in
  dependencies but risks breaking on quoted commas, escaped quotes, and the
  known BOM.
- **Sources**: [CSV Parse BOM option](https://csv.js.org/parse/options/bom/),
  [SQLite foreign key support](https://www.sqlite.org/foreignkeys.html)

### Charting and accessibility

- **Decision**: Use Chart.js for conventional statistical charts and provide a
  labeled text/table equivalent for each chart.
- **Rationale**: Chart.js renders charts on canvas, which is not inherently
  accessible to screen readers; its documentation calls for ARIA labeling or
  fallback content. A readable data table also supports exact comparison and
  inspection.
- **Alternatives considered**: Hand-drawn SVG charts avoid a chart library but
  would expand custom rendering and interaction code across many chart types.
- **Sources**: [Chart.js accessibility](https://www.chartjs.org/docs/latest/general/accessibility.html)

### Venue locations and map tiles

- **Decision**: Use Leaflet with a configurable tile layer. Provide a bundled,
  reviewed city/country coordinate lookup with provenance and mark those
  positions as approximate host-city locations. Do not query a public
  geocoder at runtime. If a location cannot be verified or map tiles fail, do
  not invent a point; keep the match and venue list usable.
- **Rationale**: The archive has 66 stadium/city/country venue keys across 64
  host city/country pairs, but no latitude/longitude. The public Nominatim
  service limits request rates and discourages bulk geocoding; relying on it
  at runtime would make the local dashboard dependent on a rate-limited
  external service. OpenStreetMap's public tile service is best-effort and
  requires visible attribution and caching, so its URL must be replaceable and
  the dashboard must not prefetch tiles.
- **Alternatives considered**: Exact stadium coordinates cannot be inferred
  from the CSV. Runtime geocoding is less reliable and has policy and
  availability constraints. A local static lookup makes its accuracy and
  provenance reviewable.
- **Sources**: [Leaflet API reference](https://leafletjs.com/reference.html),
  [OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/),
  [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/)

### Automated testing

- **Decision**: Use the stable built-in `node:test` runner for business-logic
  unit tests and API/database integration tests, with temporary database files
  for isolation. Use the existing Playwright Core performance script for
  repeatable browser rendering and filter measurements; it connects to an
  installed Chrome/Chromium executable rather than downloading a browser.
- **Rationale**: Node's runner covers domain and API behavior without a
  separate test-runner dependency. The browser check validates the explicit
  rendering and filter-response thresholds that unit tests cannot establish.
- **Alternatives considered**: Relying on API timings would not validate
  chart-rendered UI behavior. Installing browser binaries per run adds
  unnecessary download and environment variability.
- **Sources**: [Node.js test runner](https://nodejs.org/api/test.html),
  [Playwright Core](https://playwright.dev/docs/intro)

### Revised analytics

- **Decision**: Reconstruct standings after each completed matchday within
  each league/group. Apply 3 points for a win and 1 for a draw, then sort by
  points, goal difference, goals scored, and team name. Mark the result as a
  reconstruction, not an official historical table.
- **Rationale**: `group_standings.csv` contains only the final snapshot; it
  cannot supply historical rank positions. The completed-match archive is
  sufficient to consistently reconstruct the requested trajectory but may
  omit official tie-break data.
- **Decision**: Calculate team home and away wins, draws, and losses from
  completed match rows after applying the selected filters. Do not expose
  other team totals in the Teams view.
- **Decision**: Compare exactly two selected players using the supported
  summary metrics (goals, assists, attempts, completed passes, tackles, and
  saves). Plot each metric as a 0–100 percentile relative to non-null values
  among all consolidated players; provide raw values in accessible output.
- **Rationale**: Player summaries are tournament aggregates, not per-match
  records, so home/away player splits cannot be calculated. Null metrics stay
  unavailable and are excluded from percentile populations.
- **Alternatives considered**: Treating final standings as a matchday history
  would misrepresent them. Raw-value radar axes would mix incomparable units.
  Inventing missing player values as zero would mislead the comparison.

## Data Findings

- `matches.csv` has 156 fixture rows: 104 `FINISHED` and 52 `UPCOMING`.
- `finished_matches.csv` has 104 completed-match rows.
- `group_standings.csv` has 54 rows; `teams_summary.csv` has 54 teams.
- `players_summary.csv` has 1,468 consolidated player rows with country code
  and position populated.
- Required match, team, player, and standings keys were present and unique in
  the profiled source tables. `players_latest.csv` contains eight blank-ID rows
  (one per stat category); the remaining category keys correspond to the
  consolidated player IDs.
- ISO date and timestamp fields parsed successfully. Some venue and player
  display values have leading or trailing whitespace and need trimming.
- `teams_latest.csv` and `players_latest.csv` expand entities into repeated
  category rows; use the consolidated summary files for primary analytics to
  avoid duplicate team/player counts.
- Completed matches contain stadium name, city, and country code, but no
  coordinates. Player summaries contain no per-match participation records.

## Scope Resolution

The user confirmed that the project archive contains the CSVs needed for this
analytics feature and selected the analytics application scope. The unrelated
image, album, thumbnail, and EXIF requirements are not part of this plan.
The revised navigation has no standalone Matches view; match history is shown
within each venue. The Teams view is limited to grouped home/away W-D-L
results, and the player browser is replaced by a two-player radar comparison.
