# Data Model: Standings and Venue Integration

## Scope

This feature adds no persisted database entity or migration. It composes existing team, group, match, and venue records into view/API data and adds a static country-area map asset.

## Existing Domain Data

### National team

Source: `teams`

| Field | Type | Meaning |
|---|---|---|
| `team_id` | integer | Stable identity used by standings and match records |
| `team_name` | text | English display name shown in the country picker |
| `team_code` | text | Existing federation/archive code; internal matching only, never shown in the picker |

Group membership is obtained from the existing `standings` and `matches` rows, using `(league_name, group_name, team_id)`. The UI uses the group's name and league identity to request its history.

### Completed match

Source: `matches`

Only records with `status = 'FINISHED'`, a non-null `matchday`, and non-null home and away scores contribute to reconstructed rank. Existing `standingsHistoryService` applies the match outcomes and deterministic tie-break ordering: points, goal difference, goals for, team name (case-insensitive), then team ID.

### Venue participation

Source: `venues` joined through `matches`

Existing venue coordinates, precision metadata, and match participation remain unchanged. The selected team's venue highlight is derived only from completed matches involving its `team_id`, as home or away. Venue markers remain neutral and independently selectable.

## Derived View Data

### Latest group ranking

Derived per `(league_name, group_name)` from completed-match reconstruction; not persisted.

| Field | Type | Meaning |
|---|---|---|
| `leagueName` | string | Existing league identity |
| `groupName` | string | Existing group identity, e.g. `Group A1` |
| `latestMatchday` | positive integer or `null` | Greatest matchday represented in reconstructed history |
| `teamId` | integer | Stable national-team identity |
| `teamName` | string | Search/display label |
| `teamCode` | string | Internal identifier; must not appear in country-picker labels |
| `position` | positive integer or `null` | Reconstructed position at `latestMatchday`; null when no completed matchday exists |
| `played` | non-negative integer | Matches included through the latest completed matchday |
| `points` | non-negative integer | Reconstructed points through the latest completed matchday |
| `goalDifference` | integer | Reconstructed goals for minus goals against |
| `goalsFor` | non-negative integer | Reconstructed goals scored |

A group with no completed matchday remains identifiable from existing group membership but has `latestMatchday: null` and null team positions. The API must not substitute imported end-of-archive standings for this unavailable reconstructed rank.

### Matchday position history

Derived by the existing group-history endpoint. Each group's team series contains zero or more `{ matchday, position, played, points, goalDifference, goalsFor }` entries. The Venues chart uses all teams in the selected country's group and only the matchdays returned by the endpoint.

### Country map area

Source: a local, simplified GeoJSON subset with source/license metadata recorded in its attribution.

| Feature property | Type | Meaning |
|---|---|---|
| `teamCode` | string | Explicit crosswalk key to an existing `teams.team_code` |
| `teamName` | string | Corresponding existing display name, useful for diagnostics/accessible feature labels |
| `sourceAreaId` | string | Identifier from the pinned boundary source |
| `boundaryId`, `boundaryName`, `boundaryISO` | string | Boundary source identifier, display name, and source ISO code |
| `boundarySource`, `boundarySourceURL`, `boundaryYear` | string | Upstream data provider, source URL, and source-data year |
| `boundaryLicense`, `licenseSource` | string | Per-feature license label and URL to its license/source terms |
| `simplifiedGeometryGeoJSON` | string | URL of the pinned simplified source geometry |

The FeatureCollection metadata records the geoBoundaries gbOpen snapshot and
overall attribution. Per-feature provider and license details are not uniform;
consult each feature's metadata before redistributing its geometry.

The crosswalk must be explicit and tested against the active archive. A single national team may be represented by a union of multiple source features, such as England's regional boundaries, but its final feature must map to exactly one team identity. UK home-nation teams must not share one combined UK area. Unmatched teams/features remain unclassified; do not infer geometry from a code or display name at runtime.

### Map rank class

Ephemeral style state calculated from the latest position within each group:

| Condition | Map class | Visual |
|---|---|---|
| Position is `1` | `first` | Green-tinted fill |
| Position is the final position in the ranked group | `last` | Red fill |
| Any other available position | `other` | Gray fill |
| Position unavailable or area unmatched | `unavailable` | Neutral/unranked treatment, explained by the legend or existing map context |

Rank class is separate from venue marker selection and team venue highlighting. The legend explains first, last, and other ranked teams; missing positions are not presented as ranked data.

## Relationships and Validation

- Each team resolves to one active `(leagueName, groupName)` for this archive.
- Each team has zero or one matching map feature after geometry preprocessing and crosswalk validation.
- A selected team resolves to one group history request; its chart includes every team in that group.
- Venue participation is derived from completed matches only and may include multiple venues.
- Country picker labels use `teamName` only. Codes and flags are omitted from both suggestion and selected-value text.
- No local geometry or no reconstructed position is represented as unavailable; neither is fabricated.
