# API Changes: Standings and Venue Exploration

**Date**: 2026-11-27  
**Base path**: `/api/v1`

The changes extend existing endpoints; no new endpoint or database migration is planned. Existing combined league/group requests remain supported.

## `GET /standings`

### Query parameters

- `group` (optional): a group code such as `A1`, or a canonical group label such as `Group A1`.
- `league` (optional): retain existing behavior. When both `league` and `group` are supplied, filter by both as before.

### Behavior

- A group-only request resolves the selected group and returns its rows with the league context in each result.
- Unknown group values return an empty data collection using the current list endpoint response convention; the UI presents a no-results state.
- The group code must resolve to one group in the available archive. Do not select an arbitrary group if resolution is ambiguous.

### Response

```json
{
  "data": [
    {
      "leagueName": "League A",
      "groupName": "Group A1",
      "position": 1,
      "team": {
        "teamId": 39,
        "teamName": "England",
        "teamCode": "ENG"
      }
    }
  ]
}
```

Existing standings fields not shown above remain unchanged.

## `GET /standings/history`

### Query parameters

- `group` (required for group-only requests): group code or canonical group label.
- `league` (optional): when supplied with `group`, retain current validation and behavior for existing clients.

### Behavior

- Resolve the league from the uniquely identified group when `league` is omitted.
- Keep the existing response body and reconstructed-ranking semantics.
- Return the existing validation/not-found errors for missing or unknown identifiers. If stored data makes a group ambiguous, report an explicit conflict instead of returning a guessed history.

## `GET /teams`

The existing team record adds `countryCode`, sourced from `teams.country_code` and nullable when unavailable. The UI uses `teamName` as the English country label and `teamCode` for its local flag mapping.

```json
{
  "data": [
    {
      "teamId": 39,
      "teamName": "England",
      "teamCode": "ENG",
      "countryCode": "ENG"
    }
  ]
}
```

## `GET /venues`

Each existing venue record adds:

- `homeMatchOutcomes`: ordered outcome values for completed matches at that venue with both scores present. Values are `HOME_WIN`, `DRAW`, or `AWAY_WIN`, calculated from the home and away scores.
- `participatingTeamIds`: distinct team IDs from completed matches at that venue, including both home and away participants.

Scheduled matches and completed matches missing either score contribute to neither field. Existing venue fields and the `/venues/:venueId/matches` endpoint remain unchanged.

```json
{
  "data": [
    {
      "venueId": 42,
      "stadiumName": "Example Stadium",
      "city": "Example City",
      "countryCode": "EXM",
      "latitude": 47.5,
      "longitude": 19.0,
      "locationPrecision": "approximate_city",
      "homeMatchOutcomes": ["HOME_WIN", "DRAW", "AWAY_WIN"],
      "participatingTeamIds": [39, 43]
    }
  ]
}
```

