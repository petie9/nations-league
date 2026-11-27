# Research: Standings and Venue Integration

**Date**: 2026-11-27  
**Scope**: Resolve design choices for rank-colored country areas, the country-driven group chart, and the application shell.

## Decisions

### Country boundary source and licensing

- **Decision**: Use a pinned, simplified `geoBoundaries` release as the source for a local GeoJSON subset of the participating national-team areas. Use country-level boundaries for sovereign states and the relevant UK administrative areas to represent England, Northern Ireland, Scotland, and Wales separately. Group England's regional geometries into one team area without inventing or shifting boundaries. Record source metadata and include the required `geoBoundaries` name and link in the map credits and README.
- **Rationale**: The map needs country shapes rather than point styling, and national-team identity does not always match a sovereign-country polygon. The official `geoBoundaries` site describes country and subnational boundary files at ADM0–5 where available, exposes source/license metadata, and states its attribution requirements. Local geometry avoids a network request per country or a runtime dependency.
- **Alternatives considered**:
  - Natural Earth Admin 0 is public domain and lightweight, but a country-level layer does not distinguish the UK home nations that have separate teams and potentially different ranks.
  - Runtime boundary API requests add network dependence, complicate attribution and error handling, and would make map load work scale with the number of selected countries.
  - Leaving unsupported countries uncolored avoids false data, but would unnecessarily fail to represent known participating team areas where subnational geometry is available.
- **Sources**:
  - [geoBoundaries](https://www.geoboundaries.org/) documents country and subnational administrative levels, data provenance, and license/attribution requirements.
  - [Natural Earth terms of use](https://www.naturalearthdata.com/about/terms-of-use/) identifies Natural Earth data as public domain.
  - [Natural Earth Admin 0 countries](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/) describes the country-level dataset and its 258 map units.

### Map library and local geometry

- **Decision**: Reuse the installed Leaflet 1.9 GeoJSON layer support with a static, local GeoJSON asset. Keep the existing OpenStreetMap tile layer and its attribution as a separate base-map layer.
- **Rationale**: Leaflet and map lifecycle code already exist in `frontend/src/views/venues.js`; vector features can be styled and interacted with in the browser without adding a mapping package. The project currently has no country-boundary asset, so the geometry must be added explicitly.
- **Alternatives considered**: Replace Leaflet, add a choropleth plugin, or retrieve country features from an external API. Each adds dependencies or runtime network failure modes without improving the current feature.
- **Evidence**: `package.json` already includes Leaflet 1.9.4. `backend/src/data/venue-locations.json` contains city points only; repository searches found no existing country-boundary GeoJSON/TopoJSON asset.

### Team codes and map areas

- **Decision**: Add a local, explicit crosswalk from archive `teamCode` values to the GeoJSON feature identifiers. Validate the crosswalk against every active archive team, and include distinct geometry for the four UK home nations and the Kosovo team area. Do not expose team codes in country-picker labels.
- **Rationale**: Football federation codes are not uniformly identical to common geographic identifiers, and several teams represent non-sovereign national areas. Implicit string matching would silently omit or miscolor countries.
- **Alternatives considered**: Derive a feature identifier by reusing the three-letter team code (fails for aliases such as ENG/GBR and SUI/CHE); color a combined UK polygon with one team's rank (misrepresents the other home nations); fetch flags or shapes remotely (unnecessary network dependency).
- **Evidence**: The active archive contains 54 teams; country-specific names and team codes are already included in `/teams`. The boundary source supports multiple administrative levels, which allows the required home-nation features to be prepared separately.

### Latest reconstructed rank data

- **Decision**: Add one `GET /api/v1/standings/rankings` response with every team's latest reconstructed position and group identity. Compute positions using the same completed-match reconstruction and tie-break ordering as `getStandingsHistory`; include a null position when there is no completed matchday. Keep the existing group-only history endpoint for the selected chart.
- **Rationale**: A single response drives the map classification and team-to-group selection consistently. The current `/standings` endpoint represents imported standings rows, while the history service reconstructs cumulative positions after completed matchdays; using the latter avoids mixing rank semantics. Calling history separately for every group from the browser would add unnecessary fan-out.
- **Alternatives considered**: Use the imported final standings endpoint (different source from the requested reconstructed history); call `/standings/history` once per group in the browser (multiple requests and repeated group resolution); alter the existing history response (breaks its group-scoped response contract).
- **Evidence**: `backend/src/services/standingsHistoryService.js` already applies `rankTeams` after each completed matchday, and `GET /standings/history?group=A1` already accepts group-only lookups. The archive has 14 groups and the teams table provides stable IDs and display names.

### Country selection and chart placement

- **Decision**: Use an editable, name-only team search with local partial-name matching. Resolve the chosen team ID to its group from the batch rank data, highlight its completed-match venues as today, and load that group's existing history chart. Do not show codes or flags.
- **Rationale**: This preserves the user's existing venue-highlight behavior while making country selection the single driver for the requested chart. Team IDs and group membership are stable; display-name search avoids duplicate business logic in the API.
- **Alternatives considered**: Keep a flag-bearing native select (contradicts the new label requirement and does not provide clear filtered suggestions); ask the user to select a group separately (contradicts the country-driven flow); filter the chart to only the selected team's line (the specification asks for that country's group chart).
- **Evidence**: `GET /teams` already supplies team IDs and English names; `GET /standings/history` supplies every team's series for the requested group; `/venues` supplies completed-match participant IDs.

### Chart accessibility and table removal

- **Decision**: Reuse the existing Chart.js data transformation and chart rendering, but provide an option for the group history chart to omit its generated HTML data table. Keep the chart's accessible name and a concise textual description; preserve generated data tables for other charts.
- **Rationale**: The current `renderChart` helper always creates a table and makes the canvas describe it. Suppressing that table only for the standings chart meets the requested UI while avoiding a broken `aria-describedby` reference or an inaccessible unlabeled canvas.
- **Alternatives considered**: Remove all chart accessibility metadata (regression); hide the table visually (does not remove it); remove table generation globally (unrelated behavior change for existing views).
- **Evidence**: `frontend/src/components/chartFactory.js` creates accessible tables for every chart; `frontend/src/views/standings.js` renders the table titled with the group and reconstructed positions.

### Navigation and visual theme

- **Decision**: Move the existing primary navigation and brand into a left sidebar on wide screens; use an accessible compact sidebar control at narrow widths. Update global surfaces and component treatments to white and neutral grays while retaining focus visibility and data-specific chart/rank colors.
- **Rationale**: This directly meets the layout request while preserving all unrelated views and responsive access. Keeping semantic data colors separate from decorative surface colors protects readability.
- **Alternatives considered**: Move only the Venues navigation (inconsistent shell); remove color distinctions from data (contradicts rank colors and chart interpretation); keep the top bar and add a duplicate sidebar (duplicates navigation).
- **Evidence**: `frontend/src/main.js` owns the current header and nav, and `frontend/src/styles/main.css` owns the shared shell and responsive breakpoints.

## Constraints and Non-Goals

- No schema migration is required; group, team, match, and venue information already exists.
- Preserve `/standings/history`, `/venues`, and venue-match behavior for current clients.
- Keep approximate city locations and their precision labels; the new country areas do not make stadium points precise.
- No remote boundary or flag service, photo storage, thumbnails, EXIF extraction, or album grouping is included.
