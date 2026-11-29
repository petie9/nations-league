# Data Model: Venue Group Goal Trends

## Overview

This feature adds no persisted entities. It combines the selected team's
existing group identity, the selected group's roster, and the existing
per-team/per-matchday goal response to form a chart-only view model.

## Entities

### Selected country/team

Represents the country selected in the Venues country picker.

| Field | Type | Constraints |
|---|---|---|
| `teamId` | integer | Stable identity; required and positive |
| `teamName` | string | Required, non-empty |
| `leagueName` | string | Required, non-empty; used with the group to scope data |
| `groupName` | string | Required, non-empty; canonical group name from rankings |

The selection identifies one competition group by the pair
(`leagueName`, `groupName`). The group pair, not the team alone, determines the
teams shown in the trend.

### Competition group

Represents a group returned by the existing rankings data.

| Field | Type | Constraints |
|---|---|---|
| `leagueName` | string | Required |
| `groupName` | string | Required |
| `teams` | array of team identities | Complete roster for this group |

Every team in `teams` is represented in the group trend, including a team
whose eligible goal aggregate is empty or zero.

### Team matchday goal row

Represents a team's goals in the existing filtered Overview response.

| Field | Type | Constraints |
|---|---|---|
| `matchday` | positive integer or null | Null means the matchday is unknown |
| `team.teamId` | integer | Stable team identity |
| `team.teamName` | string | Country/team display name |
| `team.teamCode` | string | Stable short identity |
| `goals` | non-negative integer | Sum from completed matches with both scores known |

Rows are filtered by the selected league and group. The streamgraph uses
numbered matchdays only. Null-matchday goals are excluded from plotted values
and summarized in a notice.

### Group goal trend view

Derived data for rendering a selected group's chart; it is not stored.

| Field | Type | Constraints |
|---|---|---|
| `leagueName`, `groupName` | strings | Match the current country selection |
| `teams` | ordered team identities | Exactly the selected group's roster |
| `matchdays` | array of integers | Unique and ascending; no null entry |
| `values` | team-by-matchday goal counts | One non-negative value per team and numbered matchday |
| `unknownMatchdayGoals` | non-negative integer | Sum of null-matchday rows; not plotted |
| `status` | selection/loading/ready/empty/error | Only current selection may populate ready values |

Every absent (`teamId`, `matchday`) pair is zero-filled. No synthetic
matchdays are created. A group with no numbered scored matchdays has an empty
trend state rather than a tournament-wide fallback.

## Relationships

- One selected country/team identifies one competition group through its
  `leagueName` and `groupName`.
- A competition group contains multiple team identities.
- Each team can have one goal value per numbered matchday and one aggregate
  for unknown matchday rows.
- A group trend contains all teams in that group and all numbered matchdays
  present in its eligible goal rows.

## Eligibility and validation rules

1. A contributing match must be completed and have both scores present.
2. The selected `leagueName` and `groupName` scope every contributing match.
3. Each team's goal value is its home or away score, summed across eligible
   matches for that matchday.
4. Unknown matchdays are never converted to an integer or included in the
   chronological chart.
5. Incomplete scores are excluded, not treated as zero.
6. On selection change, loading, empty, error, and view cleanup, values tied to
   the previous group are discarded.

## Persistence

No schema, migration, or database write is introduced. Existing teams,
standings, matches, scores, and Overview filters supply all required data.
