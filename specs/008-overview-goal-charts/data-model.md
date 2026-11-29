# Data Model: Overview Goal Distribution Charts

This feature adds read-only derived projections from existing match and team
records. It introduces no stored entities, database tables, migrations, or
import columns.

## Existing source entities

### Completed match

- **Identity**: Existing `match_id`.
- **Status**: Must be `FINISHED`.
- **Filters**: Existing Overview `league`, `group`, `matchday`, and date-range
  filters apply to every projection.
- **Scoring teams**: Existing `home_team_id` and `away_team_id`, related to
  `teams.team_id`.
- **Scores**: Existing nullable, non-negative integer `home_score` and
  `away_score`.
- **League and matchday**: Existing `league_name` and nullable positive
  `matchday`.
- **Eligible for goal calculations**: Both score fields are present. A present
  value of zero is valid; a missing score is not zero.

## Derived projections

### Team goal total

One record for each team that appears in at least one eligible completed match
within the active Overview filters.

| Field | Type | Constraint |
|---|---|---|
| `leagueName` | string | League from the eligible match record |
| `team.teamId` | positive integer | Existing team ID |
| `team.teamName` | non-empty string | Existing team name |
| `team.teamCode` | non-empty string | Existing team code |
| `goals` | non-negative integer | Sum of the team's home or away score from eligible matches; zero is retained |

Records are ordered by `leagueName`, then `teamName`. When there are no eligible
completed matches, the collection is empty. Teams whose only matches have
incomplete scores do not appear in this projection.

### Matchday goal split

One record for each matchday in the filtered completed-match population,
including an unknown-matchday record where applicable.

| Field | Type | Constraint |
|---|---|---|
| `matchday` | positive integer or `null` | `null` means unknown matchday; unknown bucket sorts last |
| `homeGoals` | non-negative integer or `null` | Sum of home scores from eligible matches; `null` when `scoredMatches` is zero |
| `awayGoals` | non-negative integer or `null` | Sum of away scores from eligible matches; `null` when `scoredMatches` is zero |
| `goals` | non-negative integer or `null` | Sum of home and away subtotals; `null` when `scoredMatches` is zero |
| `scoredMatches` | non-negative integer | Count of completed matches with both scores present |
| `missingScoreMatches` | non-negative integer | Count of completed matches with either score missing |

When `scoredMatches > 0`, `goals = homeGoals + awayGoals`; zero subtotals are
valid. Incomplete matches never contribute a score. A bucket may report
`missingScoreMatches > 0` while its goal subtotals are `null` if it has no
eligible score pair.

### Overview filter

The existing filter consists of optional league, group, matchday, and date
range criteria. The same validated filter values constrain the overview
summary, team goal totals, and matchday goal splits. Upcoming fixtures are
excluded from both goal projections.

## State and empty-result behavior

- No qualifying completed score pairs produce `teamGoals: []`.
- A matchday bucket with no complete score pair has `homeGoals`, `awayGoals`,
  and `goals` as `null`, not zero.
- A valid 0–0 match produces zero-valued team and matchday totals.
- The frontend exposes zero-goal teams in the readable table even though they
  have no visible-area treemap tile.
- An unknown matchday is represented by `matchday: null` and an explicit
  textual category in the chart and its accessible values.
