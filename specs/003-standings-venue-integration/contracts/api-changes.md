# API Changes: Standings and Venue Integration

API base path: `/api/v1`

## New endpoint: `GET /standings/rankings`

Returns the latest reconstructed group positions for all teams in the active archive in one request. This endpoint is for map styling and resolving a selected team to its group; it does not replace the imported standings endpoint or the existing group-history endpoint.

### Request

No query parameters.

### Success response

HTTP `200`:

```json
{
  "data": {
    "positionMethod": "reconstructed",
    "tieBreakers": [
      "points",
      "goalDifference",
      "goalsFor",
      "teamName"
    ],
    "groups": [
      {
        "leagueName": "League A",
        "groupName": "Group A1",
        "latestMatchday": 4,
        "teams": [
          {
            "teamId": 1,
            "teamName": "Belgium",
            "teamCode": "BEL",
            "position": 1,
            "played": 4,
            "points": 10,
            "goalDifference": 5,
            "goalsFor": 9
          }
        ]
      }
    ]
  }
}
```

The example is illustrative, not fixture data. Actual results include all archive groups and their member teams. Teams within each group are ordered by reconstructed position, then by the existing deterministic tie-break behavior.

### Unavailable history

For a group with no completed, score-complete matchday, return `latestMatchday: null`, and each team's `position`, `played`, `points`, `goalDifference`, and `goalsFor` as `null`. This preserves group/team identity while explicitly indicating that no reconstructed ranking exists.

### Data and calculation rules

- Derive membership from existing teams, standings, and matches; do not add persistent ranking rows.
- Reconstruct each group's state from matches where `status = 'FINISHED'`, `matchday IS NOT NULL`, and both scores are present.
- Apply the same ordering and tie-breakers as `GET /standings/history`.
- Do not use the imported `/standings` response as a substitute for missing reconstructed history.
- Do not make a client request per team or group.
- Keep team codes in the API for internal crosswalk matching; the UI MUST display team names only in the country selector.

### Errors

- If the database is unavailable, return the application's standard `503 DATA_UNAVAILABLE` API error.
- Unexpected database/calculation failures use the centralized API error handler; do not return a success-shaped empty ranking.

## Existing endpoint retained: `GET /standings/history`

`GET /api/v1/standings/history?group=A1` remains the chart-data contract and continues returning the reconstructed matchday series for the requested group. The selected team's `leagueName` and `groupName` from `/standings/rankings` identify the history request. Keep the existing response shape and error behavior; no league input is required when the group code uniquely resolves as it does today.

## Existing venue endpoints retained

- `GET /api/v1/venues` continues to provide the current venue list and approximate location metadata.
- `GET /api/v1/venues/:venueId/matches` continues to provide paginated venue match history.
- No venue result-ring fields or endpoint semantics are required for rank classification. Team venue highlighting continues to use completed-match participant IDs already returned by venue data.

## Compatibility

This is additive at the API boundary. Do not remove or change `/standings`, `/standings/history`, `/teams`, `/venues`, or venue-match response contracts as part of this feature.
