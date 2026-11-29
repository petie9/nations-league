# API Contract: Team Attempts and Goals

## `GET /api/v1/overview/team-attempts-goals`

No query parameters. The endpoint describes the current aggregate team-statistics snapshot, independently of `/overview` match filters.

Successful response:

```json
{
  "data": {
    "scope": "Current tournament team-statistics snapshot",
    "teams": [
      {
        "team": { "teamId": 1, "teamName": "England", "teamCode": "ENG" },
        "attempts": 70,
        "goals": 14
      }
    ],
    "excludedTeams": 0
  }
}
```

- `teams` contains one row per eligible team ordered by team name and then ID; `attempts` and `goals` are finite non-negative numbers from the same team-statistics row, including zeros.
- `excludedTeams` is a non-negative integer: the number of teams missing either valid value, including teams without a statistics row. Empty results use `teams: []` and the real exclusion count.
- Unknown query parameters use the existing validation error format. An unavailable database returns the existing 503 `DATA_UNAVAILABLE` error envelope. Unexpected failures use the application's existing error handling; they are not returned as an empty success.
- Document this endpoint in the existing OpenAPI contract. Existing `/overview`, `/teams/{teamId}/results` and `/teams/{teamId}/result-filter-options` contracts and filter behavior remain unchanged.

## Unrestricted Venues request

The Venues result view calls `GET /api/v1/teams/{teamId}/results` without query parameters. Its existing response shape and backend support for optional filters remain unchanged.
