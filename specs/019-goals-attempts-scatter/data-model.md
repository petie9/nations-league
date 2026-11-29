# Data Model: Goals and Attempts Scatter Plot

## Team statistics snapshot

- One `teams` identity (`teamId`, `teamName`, `teamCode`) may have one `team_statistics` row.
- `attempts` and `goals` are the unfiltered aggregate values from that same row; they are not derived from match scores.
- A value is valid only when it is a finite numeric value greater than or equal to zero; zero is valid. Missing rows, nulls, nonnumeric, non-finite and negative values make the team ineligible.
- The candidate population is all rows in `teams`, including teams without a statistics row. Each candidate is either one eligible point or one exclusion, never both.

## Scatter point and coordinate group

- Each eligible point contains team identity, `attempts` (x) and `goals` (y), preserving exact values.
- A coordinate group contains all points whose exact attempts and goals are equal. It supplies one interaction target and individually readable team details without moving or deduplicating the underlying points.
- Axes start at zero and use safe positive ranges when maxima are zero; padding keeps boundary markers and labels within the plot.
- The displayed snapshot scope describes the current aggregate team-statistics snapshot and does not imply per-match or per-round filtering.

## Unrestricted role result

- Country selection requests all `FINISHED` matches in which the team is home or away, with no league, group, matchday or date restriction. Unknown group and matchday do not exclude matches.
- Existing result model derives wins, draws, losses and `unknown = matchesPlayed - wins - draws - losses` per role; empty and unknown-only states remain distinct.

## Presentation transitions

1. Plot: loading clears previous points/details; a current success shows ready or empty and its excluded count; a current failure shows an error; disposal or navigation invalidates pending responses.
2. Results: changing or clearing the country clears prior role data immediately; only the latest unfiltered request may render. Error and disposal leave no stale role data.
3. Plot interaction: hover, focus, click/tap and keyboard activation expose every member of the targeted coordinate group; moving to another target replaces the details.
