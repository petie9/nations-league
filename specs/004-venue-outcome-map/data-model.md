# Data Model: Venue Outcome Map and Country Selection

## Scope

No new persisted entity is needed. The feature derives venue outcomes and group labels from existing completed match and venue records, and reuses existing national-team, group-history, and location data.

## Existing Domain Data

### Venue

Source: `venues`

| Field | Type | Meaning |
|---|---|---|
| `venue_id` | integer | Stable identity for a distinct stadium |
| `stadium_name` | text | Venue display name |
| `stadium_city` | text or `null` | Host city |
| `stadium_country_code` | text or `null` | Existing location country code |
| `latitude`, `longitude` | number or `null` | Reviewed approximate city coordinates or unavailable |
| `location_precision` | text | `approximate_city` or `unavailable` |

Different venue records may share coordinates. They remain distinct records and must not have their result histories combined.

### Completed venue match

Source: `matches` joined to `venues`

| Field | Type | Meaning |
|---|---|---|
| `status` | enum | Only `FINISHED` matches are eligible |
| `home_score`, `away_score` | integer or `null` | Both must be present for an outcome segment |
| `home_team_id`, `away_team_id` | integer | Participants used for home outcome and country highlighting |
| `group_name` | text or `null` | Group identity, commonly `Group A1` |
| `league_name` | text or `null` | Division identity, commonly `League A` |
| `venue_id` | integer or `null` | Venue association; null locations are not mapped |

## Derived Venue Map Data

### Home match outcome

For each completed, score-complete match with a venue:

| Condition | Outcome value | Marker segment |
|---|---|---|
| `home_score > away_score` | `HOME_WIN` | Green |
| `home_score = away_score` | `DRAW` | Gray |
| `home_score < away_score` | `AWAY_WIN` | Red |

`homeMatchOutcomes` preserves the API's deterministic match ordering. A segment represents one match, including repeated outcomes; it is not a percentage or an aggregate count.

### Venue group codes

`groupCodes` is the distinct set of codes represented by finished matches with a known venue and group identity. A canonical group name such as `Group A1` displays as `A1`; the initial division letter and following group number together identify the group. Codes are sorted deterministically. A finished match with a missing score may still contribute its known group code. Missing or unrecognized group names do not produce guessed codes.

The center label shows the codes when they fit. Accessible venue details expose every code and the home win/draw/loss totals even if the point is too small to show them all.

### Venue map point

Each venue with a usable existing location has a point. The point's ring has one segment per `homeMatchOutcomes` entry, and the central label uses that venue's `groupCodes`. A coordinate shared by several venues presents distinct selectable venue choices; each choice retains its own outcomes, codes, and match history.

Venues without completed home outcomes remain selectable but show no fabricated colored segment. Venues without usable coordinates remain in the venue list and are not represented as located map points.

### Country selection

The browseable/searchable options are derived from the existing rankings response:

| Field | Use |
|---|---|
| `teamId` | Match participant ID used to determine venue highlights |
| `teamName` | Name-only selector label and selected value |
| `leagueName`, `groupName` | Resolve the existing group-position chart |

Selecting a team highlights venues with a completed match involving its ID and displays the history for its group. It does not change home-result ring colors, which always represent the home team's outcome.

## Validation Rules

- Only `FINISHED` matches with both scores contribute an outcome segment.
- A `FINISHED` match with a known group may contribute a group code even when its score is unavailable; an upcoming fixture may not.
- The number of outcome entries remains equal to the number of eligible matches, even when outcomes repeat.
- Group codes are deduplicated for display but are not used to deduplicate outcome segments.
- Match outcomes, group identities, and venue coordinates are not inferred when source fields are missing.
- Approximate city points retain their approximate-location label.
- Country selector options show names only; codes and flags are not displayed.
- Multiple venues at a shared coordinate retain separate venue IDs and result arrays.
