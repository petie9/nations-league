# Data Model: Overview Chart Enhancements

This feature adds derived API and presentation data only. It does not add or modify persistent SQLite entities.

## Existing Source Entity: Match

Relevant stored fields from `matches`:

| Field | Type | Use |
|---|---|---|
| `kickoff_date` | ISO date string | Daily grouping and calendar bounds |
| `status` | `FINISHED` or `UPCOMING` | Only completed matches contribute goals |
| `home_score` | nullable integer | Must be present for goal aggregation |
| `away_score` | nullable integer | Must be present for goal aggregation |
| `league_name`, `group_name`, `matchday` | text/integer | Existing Overview filters |

The shared Overview filter builder remains the source of query predicates and date validation.

## Derived API Entity: Calendar Range

| Field | Type | Validation/meaning |
|---|---|---|
| `startDate` | ISO date string | First visible date after applying the archive bounds and active date lower bound |
| `endDate` | ISO date string | Last visible date after applying the archive bounds and active date upper bound |

The range is `null` when the archive has no dated matches or the active date bounds do not overlap the archive. Without date bounds it spans the archive’s earliest through latest `kickoff_date`. Non-date Overview filters do not change these tournament-wide boundaries.

## Derived API Entity: Calendar Day Goal

| Field | Type | Validation/meaning |
|---|---|---|
| `date` | ISO date string | A date with at least one eligible match, sorted ascending |
| `goals` | non-negative integer | Sum of home and away scores for all eligible matches on that date |

An eligible match is `FINISHED`, has both scores present, has a date, and satisfies the active Overview filters. A valid 0–0 match contributes a row with `goals: 0`. Scheduled, incomplete-score, and undated records do not contribute. The frontend creates explicit zero-valued cells for dates between `startDate` and `endDate` that are absent from this array.

If there are no eligible dated matches in the selected filter scope, the UI shows an empty state instead of a calendar of misleading zeros.

## Existing Derived Entity: Team-Goal Cell

The chart cell retains `teamId`, `teamName`, `teamCode`, and `goals`. SVG path accessibility details continue to identify the team and its goal total. A visible text label is rendered only when its measured bounds fit inside its Voronoi polygon.

## Existing Derived Entity: Home/Away Result Totals

Each role retains `matchesPlayed`, `wins`, `draws`, and `losses`; `unknown` is `matchesPlayed - wins - draws - losses`. The UI displays the role total and all four category counts, including zeros, adjacent to the existing doughnut chart. No result-table entity or database change is introduced.
