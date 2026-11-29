# Data Model: Overview Chart Cleanup

This feature changes presentation only. It adds no stored entities, fields,
relationships, or database migrations.

## Existing read models

### Matchday goal split

The existing Overview response supplies the source values for each stacked
column:

| Field | Meaning | Display rule |
|---|---|---|
| `matchday` | Positive matchday number or `null` for unknown | Use the numbered label or **Unknown matchday** |
| `homeGoals` | Home-team goal subtotal from complete score pairs, or `null` when none are scored | Draw inside the home segment; preserve zero |
| `awayGoals` | Away-team goal subtotal from complete score pairs, or `null` when none are scored | Draw inside the away segment; preserve zero |
| `scoredMatches` | Number of complete score pairs in the bucket | Include the category only when greater than zero |
| `missingScoreMatches` | Number of completed matches in the bucket with an incomplete score | Keep excluded from plotted values and include in the existing notice |

When `scoredMatches` is positive, both goal subtotals are non-negative
integers and their sum is the bucket's existing `goals` value. When there are
no complete score pairs, subtotals remain `null`, not zero. The chart and its
accessible description use this same filtered data.

### Match results by matchday

The existing results read model contains a matchday category and outcome
counts for home wins, draws, away wins, and unknown outcomes. It remains the
source for the completed-results chart and its text summary. Its duplicate
visible data table is removed.

### Tournament totals

The existing aggregate values for completed matches, upcoming fixtures,
goals, average goals, and attendance continue to populate the Tournament
totals table unchanged.

## Relationships and lifecycle

- The shared league, group, matchday, and date filters continue to select the
  matches used by the remaining Overview charts.
- The Goals by team view model is no longer consumed by Overview. The API's
  `teamGoals` response remains unchanged for compatibility.
- Chart labels are a presentation projection of the current filtered
  matchday goal split; they are not stored separately.
- On a filter change, empty result, error, or navigation, the existing chart
  cleanup lifecycle destroys prior chart instances and replaces their
  accessible descriptions.
