# Data Model: Matchday Results Trends

This feature changes presentation only. It adds no stored fields, entities,
relationships, API fields, or database migrations.

## Existing response data

### Matchday result bucket

The existing filtered Overview response supplies one bucket per numbered
matchday with completed results and an optional unknown-matchday bucket.
Buckets are ordered by numbered matchday, with the unknown bucket last.

| Field | Meaning | Use in this feature |
|---|---|---|
| `matchday` | Positive matchday number, or `null` when the matchday is unknown | Chronological comparison key; `null` has no delta |
| `homeWins` | Number of completed home wins in the bucket | Input to total known wins |
| `draws` | Number of completed draws in the bucket | Retained in the existing outcome chart |
| `awayWins` | Number of completed away wins in the bucket | Input to total known wins |
| `unknownResults` | Completed results that could not be classified as a win or draw | Retained in the existing chart; excluded from win totals |

These are filtered response values. No score or outcome is inferred in the
frontend.

## Derived matchday win trend

The frontend derives one trend item for each existing result bucket:

| Derived value | Definition | Availability |
|---|---|---|
| `totalWins` | `homeWins + awayWins` | Available for every bucket, including an unknown-matchday bucket |
| `changeFromPrevious` | `current.totalWins - previous.totalWins` | Available only when the current matchday is numbered and the exact preceding numbered matchday is present in the same filtered response |
| `changeLabel` | Signed display value (`+N`, `-N`, or `0`), otherwise `N/A` | `N/A` for the first numbered matchday, a missing preceding bucket, or unknown matchday |

For example, if Matchday 2 has 18 home wins and 14 away wins, its total is
32. If Matchday 1 has 30 total wins, the Matchday 2 change is `+2`. If
Matchday 1 is absent from the filtered response, Matchday 2 displays `N/A`
rather than comparing with an earlier or unfiltered value.

## Lifecycle and relationships

- The existing league, group, matchday, and date filters determine the
  response buckets and therefore all derived trend values.
- A filter change replaces the current derived values; an empty response,
  error, or navigation destroys the prior chart and its accessible
  description.
- The existing outcome chart continues to use the original bucket counts.
- Tournament totals are removed from the Overview presentation; backend
  response metrics are unchanged.
