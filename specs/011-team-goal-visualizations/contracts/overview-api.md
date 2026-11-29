# Overview API Contract: Team Goal Visualizations

## Endpoint

Extend the existing `GET /api/v1/overview` response. Do not add a separate
endpoint or change existing query parameter behavior.

## Response changes

Keep the existing `teamGoals` field and its shape. Add:

```json
{
  "teamGoalsByMatchday": [
    {
      "matchday": 1,
      "team": {
        "teamId": 10,
        "teamName": "Example",
        "teamCode": "EXM"
      },
      "goals": 2
    },
    {
      "matchday": null,
      "team": {
        "teamId": 10,
        "teamName": "Example",
        "teamCode": "EXM"
      },
      "goals": 1
    }
  ]
}
```

The example is illustrative; the endpoint response retains all existing
Overview fields.

## Field requirements

- `teamGoalsByMatchday` is always an array.
- `matchday` is either a positive integer or `null` for unknown matchday.
- `team` contains the stable numeric `teamId`, `teamName`, and `teamCode`.
- `goals` is a non-negative integer.
- Each row aggregates only completed matches with both scores present and
  includes goals scored as either home or away team.
- Rows obey the same normalized Overview filters as every other aggregate.
- Rows are ordered by numbered matchday ascending, unknown matchday last, and
  then by team name and identifier for deterministic output.
- An absent team/matchday combination means zero eligible goals; clients may
  fill it with zero when constructing a complete chart matrix.
- Unknown-matchday rows are included for reconciliation but are not plotted
  on the streamgraph's numbered matchday axis.

## Compatibility and errors

- This is an additive response change; existing fields, filters, status codes,
  and error shapes remain unchanged.
- No database schema change or migration is required.
- Invalid filters and service failures retain the existing API error
  behavior.

The canonical OpenAPI schema is maintained at
[`specs/001-nations-league-analytics/contracts/openapi.yaml`](../../001-nations-league-analytics/contracts/openapi.yaml).
Update its Overview schema to include this field and its row schema.
