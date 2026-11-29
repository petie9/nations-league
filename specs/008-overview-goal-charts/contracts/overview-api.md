# Overview API Contract: Goal Charts

This is the feature-specific additive contract for the existing
`GET /api/v1/overview` endpoint. The canonical API definition is
`specs/001-nations-league-analytics/contracts/openapi.yaml` and must be updated
with these fields during implementation.

## Request

Use the existing optional Overview query parameters:

- `league`
- `group`
- `matchday`
- `dateFrom`
- `dateTo`

The endpoint applies the same filters to its existing summary fields and both
goal-chart projections. Only `FINISHED` matches are eligible.

## Response additions

The endpoint continues returning the existing `{ "data": ... }` envelope and
all existing fields. Add the following fields to `data`:

### `teamGoals`

An array ordered by league name and team name. Each item has this shape:

```json
{
  "leagueName": "League A",
  "team": {
    "teamId": 1,
    "teamName": "England",
    "teamCode": "ENG"
  },
  "goals": 5
}
```

The array includes teams with zero goals when they appear in at least one
filtered completed match with both scores present. It is empty when there are
no eligible matches. Team totals are derived from the match-level score for
the team's home or away role, not from standings or unfiltered team summaries.

### Expanded `goalsByMatchday`

Preserve the existing `matchday`, `goals`, `scoredMatches`, and
`missingScoreMatches` fields, and add:

- `homeGoals`: non-negative integer or `null`
- `awayGoals`: non-negative integer or `null`

Both subtotals and `goals` are `null` exactly when `scoredMatches` is zero.
Otherwise they are integer sums from complete score pairs and
`goals = homeGoals + awayGoals`. A 0–0 match is represented by integer zero
values. An incomplete score pair increments `missingScoreMatches` but
contributes neither team's score.

Matchday rows are ordered numerically with `matchday: null` last. Complete
score pairs with a null matchday remain in that bucket. The frontend displays
the unknown category when that bucket has at least one scored match.

## Compatibility and errors

- Existing response fields, filter meanings, and error responses remain
  unchanged.
- No request parameter or database schema change is introduced.
- Invalid filters continue to use the existing validation response.
