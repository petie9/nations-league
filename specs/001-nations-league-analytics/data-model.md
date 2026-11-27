# Data Model: Nations League Analytics Dashboard

## Sources and Import Rules

The application reads the existing CSVs under `archive/` and never modifies
them. Import the schedule from `matches.csv`; upsert the corresponding
completed rows from `finished_matches.csv` as authoritative result records.
Import consolidated `players_summary.csv` and `teams_summary.csv`, plus
`group_standings.csv`.

The `*_latest.csv` files contain multiple category rows per team or player.
They are not the primary source for consolidated analytics and must not be
summed together with the summary files. CSV parsing must detect the UTF-8 BOM,
validate expected columns, normalize valid numeric identifiers, and preserve
blank numeric values as NULL. Report invalid rows and fail the database refresh
atomically rather than exposing partial data.

## Entities

### Team

Represents a participating national team.

| Field | Type | Rules |
|-------|------|-------|
| `team_id` | Integer | Primary key from the archive |
| `team_name` | Text | Required |
| `team_code` | Text | Required; indexed |
| `country_code` | Text | Nullable source country code |

Relationships: one team may be the home team or away team in many matches, may
have many players, and has one current summary row and one or more standings
rows.

### Venue

Represents a stadium identified by its name and host location.

| Field | Type | Rules |
|-------|------|-------|
| `venue_id` | Integer | Database primary key |
| `stadium_name` | Text | Required when supplied |
| `stadium_city` | Text | Nullable |
| `stadium_country_code` | Text | Nullable |
| `latitude` / `longitude` | Real | Nullable; city-level lookup only |
| `location_precision` | Text | `approximate_city` or `unavailable` |
| `coordinate_source` | Text | Provenance for any populated coordinates |

The venue uniqueness key is the normalized combination of stadium name, city,
and country code, so identical stadium names in different locations remain
distinct. The CSV has no coordinates; all mapped positions must be labeled
approximate city locations. Missing or unverified lookup entries remain
unmapped.

### Match

Represents one scheduled or completed fixture.

| Field | Type | Rules |
|-------|------|-------|
| `match_id` | Integer | Primary key from the archive |
| `status` | Text | `FINISHED` or `UPCOMING` |
| `kickoff_date` / `kickoff_time` | Text | ISO date / UTC timestamp |
| `matchday` / `matchday_name` | Integer / Text | Matchday context |
| `round_name` | Text | Competition phase |
| `league_name` / `group_name` | Text | Competition filters |
| `home_team_id` / `away_team_id` | Integer | Required team foreign keys |
| `home_score` / `away_score` | Integer | Nullable until completed |
| `result` | Text | `HOME_WIN`, `AWAY_WIN`, `DRAW`, or NULL |
| `winner_team_id` | Integer | Nullable for draws/upcoming fixtures |
| `total_goals` / `goal_difference` | Integer | Nullable until completed |
| `home_points` / `away_points` | Integer | Nullable until completed |
| `venue_id` | Integer | Nullable venue foreign key |
| `match_attendance` | Integer | Nullable |

Completed matches are derived from finished records and counted once by
`match_id`. Home and away statistics use the selected team's role in each
completed match; an away team's goals for are `away_score`, not `home_score`.
Scheduled fixtures with no result are never included in result aggregates.

### Standing

Stores the source archive's final group table only. It is not a historical
matchday snapshot and must not be used to imply past positions.

| Field | Type | Rules |
|-------|------|-------|
| `team_id` | Integer | Team foreign key |
| `league_name` / `group_name` | Text | Required group context |
| `position` | Integer | Ranking in group |
| `played`, `won`, `drawn`, `lost` | Integer | Source counts |
| `goals_for`, `goals_against`, `goal_difference` | Integer | Source totals |
| `points` | Integer | Source total |

Use `(league_name, group_name, team_id)` as the unique key.

### Reconstructed Matchday Rank

This is a derived view over completed `Match` rows, not a persisted source
entity. Partition results by league and group, order completed matchdays
chronologically/numerically, and recalculate each group's table after each
matchday. Award 3 points for a win and 1 for a draw. Sort by points descending,
goal difference descending, goals scored descending, then team name
alphabetically. Assign positions after sorting and label the chart and its
accessible equivalent as reconstructed rankings. Upcoming fixtures are
excluded. Include every team in the group at each plotted matchday; teams yet
to play have zero played, points, goals, and goal difference and sort
alphabetically among otherwise tied teams.

### Team Summary Statistics

One consolidated summary row per team, keyed by `team_id`, may retain the
numeric fields from `teams_summary.csv` for source fidelity. Blank metrics are
nullable. These totals are not exposed in the Teams view; its grouped
home-versus-away W-D-L values are derived exclusively from completed `Match`
rows.

### Player and Player Statistics

`Player` contains `player_id` (primary key), `player_name`, `country_code`,
`position`, and `team_id` (team foreign key). `PlayerStatistics` is a
one-to-one row keyed by `player_id`, with the numeric fields from
`players_summary.csv`: appearances, minutes, goals, assists, speed, distance,
shooting, passing, attacking, defensive, goalkeeping, and disciplinary
statistics. Empty or unavailable values remain NULL. Country and position
filters use `country_code` and `position`.

The current source is player-season aggregate data, not a match log. No
player home/away metric is stored or returned. Country and position candidate
filters are applied independently for each comparison selector.

## Relationships

```text
Team 1 ─── * Match (home role)
Team 1 ─── * Match (away role)
Team 1 ─── * Player
Team 1 ─── 1 TeamStatistics
Team 1 ─── * Standing
Venue 1 ─── * Match
Player 1 ─── 1 PlayerStatistics
```

## Indexes and Integrity

- Enable SQLite foreign-key enforcement on every database connection.
- Index match status/date, league/group/matchday, home team, away team, and
  venue for common filters and detail lookups.
- Index players by `(country_code, position, team_id)` and standings by
  `(league_name, group_name, position)`.
- Enforce unique source IDs and venue keys; reject orphan team, player, or
  venue relationships.
- Populate or refresh all imported tables in a transaction. Preserve the
  existing generated database until a replacement import validates and commits.

## Derived Metrics

- Team home/away wins, draws, and losses are aggregated from completed
  `Match` rows after applying active league, group, matchday, and date filters.
  The chart has only these three outcomes for each home/away series.
- Player comparison uses a fixed supported metric list: goals, assists,
  attempts, completed passes, tackles, and saves. Compare each selected
  player's raw metric against all players with a non-null value for that
  metric. Percentile is `100 * (averageRank - 1) / (N - 1)` using one-based
  average ranks for ties; when `N` is 1, use 50. Null raw values produce null
  percentiles and are displayed as unavailable, not zero.
- Missing source values are excluded from averages and shown as unavailable,
  not converted to zero.
