# Research: Standings and Venue Exploration

**Date**: 2026-11-27  
**Scope**: Resolve implementation choices from the feature specification using the existing project and archive.

## Decisions

### Group-only standings lookup

- **Decision**: Use the existing `group_name` as the selected group identity, allow searching by its short identifier (for example `A1`) or full label (`Group A1`), and resolve the associated league from stored standings/matches when loading reconstructed history. Keep accepting the existing combined `league` and `group` query for compatibility.
- **Rationale**: The archive has 14 distinct group names (`Group A1` through `Group D2`) and each identifier maps to one league. The league letter in the group code already supplies that context. The existing standings and history services currently require league context for history, so group-only resolution belongs at the service/API boundary rather than in a new data field.
- **Alternatives considered**: Keep the separate league selector (does not meet the request); add a new group-code database column (duplicates derivable data and needs a migration); fetch history by making the browser guess a league (duplicates business rules in the UI).
- **Evidence**: `archive/group_standings.csv` contains the distinct group/league pairs; `backend/src/services/overviewService.js` and `backend/src/services/standingsHistoryService.js` currently use both `league_name` and `group_name`.

### Shared stadium map locations

- **Decision**: Group venues that have the same valid approximate coordinates into one map location. Its popup lists each stadium separately, with an outcome ring and a stadium selection action for each item. Selecting an item updates the existing venue details and match history for only that venue.
- **Rationale**: Current coordinates are host-city approximations, so different stadium records in the same city can intentionally share a point. Showing an explicit venue chooser preserves the approximate location and avoids silently opening whichever overlapping marker Leaflet happens to hit.
- **Alternatives considered**: Keep overlapping independent markers (one obscures the others); move marker coordinates apart (misrepresents the geographic data); add a clustering library (new dependency and unnecessary at the current scale).
- **Evidence**: `backend/src/data/venue-locations.json` stores city-centre coordinates; `frontend/src/views/venues.js` creates one `L.circleMarker` per venue; `backend/src/utils/venueIdentity.js` keeps stadium identities distinct.

### Home-outcome segments

- **Decision**: Add each venue's ordered completed home-side outcomes to the existing `/venues` response and render one neutral/green/red ring segment for each known draw/win/loss. Exclude scheduled matches and finished matches without both scores. Use the existing Leaflet dependency and local CSS for segmented marker styling.
- **Rationale**: The view needs one result per match to draw an accurate segmented outline; aggregate counts alone lose the per-match representation, while one match-list request per marker would create unnecessary network traffic. Scores and status are already present in the database.
- **Alternatives considered**: Use only totals in the API (does not specify one segment per match); request every venue's match list separately (unbounded request fan-out); add a mapping or chart plugin (not required).
- **Evidence**: `backend/src/services/venueService.js` already lists venues and finished matches; `matches` has status, home/away scores, and venue ID; `frontend/src/views/venues.js` already uses Leaflet.

### National-team selector and flags

- **Decision**: Reuse `/teams` as the source for country/team choices, include the existing team's `countryCode` in its response, display its English `teamName`, and render the flag using a local mapping from the archive's team codes. Highlight a venue when a completed match at that venue includes the selected team ID. Keep code/name mapping local and do not fetch flag images from a third party.
- **Rationale**: The archive already contains 54 teams with English country names and country/team codes. A local mapping avoids extra requests and dependencies. A selected team ID maps unambiguously to the home/away IDs in match records.
- **Alternatives considered**: Filter by stadium host country (does not identify the national team whose stadium history is requested); use the `country_code` stored on a venue (wrong entity); use remote flag services (network dependence and unnecessary third-party calls).
- **Evidence**: `archive/teams_summary.csv` contains 54 team rows; `backend/src/db/migrations/001-initial-schema.sql` defines `teams.country_code`; `backend/src/services/teamHomeAwayService.js` exposes the existing `/teams` list but currently omits `countryCode`.

### Zoom and validation

- **Decision**: Keep Leaflet and its built-in zoom controls, enable scroll-wheel zoom, preserve map pan, and validate behavior with existing Node tests and a production build plus the feature's manual browser checks.
- **Rationale**: Leaflet 1.9 is already installed and the map already configures `maxZoom`; no map-library replacement or dependency is needed. The current view explicitly disables wheel zoom.
- **Alternatives considered**: Add a separate map control package or replace Leaflet (adds dependencies and migration work without feature value).
- **Evidence**: `package.json` lists Leaflet 1.9.4; `frontend/src/views/venues.js` creates the existing map with `scrollWheelZoom: false`.

## Constraints and Non-Goals

- No schema migration is expected; all required keys and match results exist in current tables.
- Preserve approximate host-city precision labels.
- Image storage, thumbnails, EXIF handling, and albums in the supplied technical-context text are outside this feature's scope.
- Flag mapping must cover the active archive's country/team codes; unknown codes must not be assigned a guessed flag.

