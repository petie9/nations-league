# Data Model: Standings and Venue Exploration

**Date**: 2026-11-27

This feature reuses the existing SQLite schema. It adds no persistent entities or migrations; the derived records below describe API and view models.

## Existing Entities

### Group standings

- **Source**: `standings` joined to `teams`; `matches` supplies completed results for the reconstructed history.
- **Identity**: `(league_name, group_name)` in storage; the current archive's group name (for example `Group A1`) uniquely identifies its league and group code (`A1`).
- **Fields used**:
  - `leagueName`: league context, such as League A.
  - `groupName`: canonical group label, such as Group A1.
  - `groupCode`: derived identifier, such as A1; not stored independently.
  - Team record, source standings, and reconstructed matchday series.
- **Relationships**: A group contains standings rows for multiple teams and completed match records for those teams.
- **Validation**: Resolve a supplied code or full group label to exactly one available group. Return the existing not-found/error shape for no match; do not silently select a different group. Keep current league-and-group requests valid.

### National team

- **Source**: `teams`.
- **Fields used**:
  - `teamId`: stable team identifier.
  - `teamName`: English country/team display name.
  - `teamCode`: archive code used for flag lookup.
  - `countryCode`: stored country code, which may be null.
- **Relationships**: A team participates in matches as home or away; it can be associated with multiple venues.
- **Validation**: A flag is displayed only when the local mapping recognizes the code. Match filtering uses `teamId`, not a display string or guessed country name.

### Venue

- **Source**: `venues`.
- **Fields used**:
  - `venueId`, `stadiumName`, `city`, and host `countryCode`.
  - `latitude`, `longitude`, and `locationPrecision`.
  - Completed match history, derived home outcomes, and participating team IDs.
- **Relationships**: A venue has zero or more matches; each match references at most one venue and two national teams.
- **Validation**: A map marker requires valid coordinates and the existing approximate-city precision. Multiple distinct venue IDs can share the same coordinates and must remain separately selectable.

## Derived View Models

### Venue home outcome

- **Fields**: `HOME_WIN`, `DRAW`, or `AWAY_WIN` for a completed match with both scores known.
- **Meaning**: The outcome is expressed from the match's home side, not from the selected national team's perspective.
- **Rendering**: One segment per returned outcome: green for `HOME_WIN`, neutral for `DRAW`, red for `AWAY_WIN`.
- **Validation**: Ignore scheduled matches and finished records with a missing score; do not infer an outcome from missing values.

### Venue participation/highlight

- **Fields**: A set of team IDs participating in completed matches at a venue.
- **Relationship**: Includes both home and away teams.
- **Rendering**: A selected team highlights each venue whose participation set contains that team's ID; clearing selection removes only this overlay.

### Shared map location

- **Fields**: Valid latitude/longitude and the collection of distinct venue view models at that coordinate.
- **Relationship**: One map point can represent multiple venue IDs because coordinates are approximate city-centre locations.
- **Rendering**: The point opens an accessible chooser containing each stadium name, outcome ring, and an action to select its venue history.

## State Transitions

- **Group search**: Empty/query text → matching group choices → selected canonical group → reconstructed standings; unmatched text → recoverable no-results state.
- **Team filter**: No team selected → selected team highlights matching venues → cleared selection restores the unfiltered map.
- **Venue selection**: Map location clicked → venue chooser opened → one venue selected → that venue's details and completed match history shown.

