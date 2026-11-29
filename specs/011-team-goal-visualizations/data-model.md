# Data Model: Team Goal Visualizations

This feature derives chart data from the existing match, team, and competition
records. It introduces no persisted entities and requires no schema migration.

## Existing source: filtered team goal total

Each row in the existing `teamGoals` response represents a team present in
selected completed matches with both scores available.

| Field | Type | Rules |
|---|---|---|
| `leagueName` | string | Existing classification; not used to group or size chart cells. |
| `team.teamId` | positive integer | Stable identity used to combine totals. |
| `team.teamName` | string | Display label. |
| `team.teamCode` | string | Short accessible/visual label. |
| `goals` | non-negative integer | Sum of the team's home and away goals in eligible selected matches. |

### Relationships and eligibility

- A team can have one total row and zero or more matchday subtotal rows.
- Teams are identified by `teamId`, not by display name or league.
- Only completed matches with both scores available contribute goals.
- The same normalized Overview filters are applied to all aggregate fields.
- Participating teams whose eligible total is zero remain in the data
  alternative, but do not get a zero-area chart cell.

## New response aggregate: team goals by matchday

The additive `teamGoalsByMatchday` response contains one subtotal per team and
matchday represented in the eligible selected matches.

| Field | Type | Rules |
|---|---|---|
| `matchday` | positive integer or `null` | `null` means matchday is unknown; sort after numbered days. |
| `team` | team identity object | Same `teamId`, `teamName`, and `teamCode` shape as `teamGoals`. |
| `goals` | non-negative integer | Sum of this team's goals for eligible matches in the matchday bucket. |

Rows are ordered by numbered matchday ascending, with unknown matchday last,
then by team name and stable team identifier. There is no row for a team/day
combination with no eligible match; the frontend fills such combinations with
zero for the streamgraph and its table.

## Derived view-model entities

### Treemap cell

One cell per team with `goals > 0`.

- **Identity**: `teamId`
- **Weight**: `goals`
- **Label**: country/team name and goal count
- **League**: not included in the visual hierarchy
- **Zero-goal handling**: excluded from geometry and retained in the linked
  accessible totals table

### Streamgraph series

One series per team in the filtered `teamGoals` population.

- **Identity**: `teamId`
- **Name**: country/team name
- **Domain**: numbered matchdays present in eligible
  `teamGoalsByMatchday` rows, ascending
- **Value**: that team's goals in the matchday; absent combinations are zero
- **Unknown matchdays**: excluded from the chronological domain and paths;
  their counts remain represented in the treemap totals and are disclosed in
  the data alternative
- **No eligible numbered matchdays**: render the defined empty state rather
  than an invalid or misleading path

The API source and derived shapes are specified in
[the Overview API contract](contracts/overview-api.md) and
[the Overview UI contract](contracts/overview-ui.md).
