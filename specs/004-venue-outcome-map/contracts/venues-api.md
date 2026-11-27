# Venue Map Data Contract

Base path: `/api/v1`

## Existing endpoint extended: `GET /venues`

The endpoint continues to return one item per distinct venue that has at least one finished match. Each item retains the existing venue, location, outcome, and participant fields and adds distinct group codes for the venue's finished matches with a known group identity.

### Venue item

```json
{
  "venueId": 18,
  "stadiumName": "Puskás Aréna",
  "city": "Budapest",
  "countryCode": "HUN",
  "latitude": 47.4979,
  "longitude": 19.0402,
  "locationPrecision": "approximate_city",
  "coordinateSource": "reviewed city lookup",
  "homeMatchOutcomes": ["HOME_WIN", "DRAW", "AWAY_WIN"],
  "groupCodes": ["A1", "B2"],
  "participatingTeamIds": [1, 2, 8]
}
```

The sample is illustrative. `homeMatchOutcomes` is ordered deterministically by kickoff date, kickoff time, and match identity. Each value represents one `FINISHED` match with both scores:

- `HOME_WIN`: the home team scored more goals
- `DRAW`: both teams scored the same number
- `AWAY_WIN`: the home team scored fewer goals

`groupCodes` contains distinct, recognized codes from all `FINISHED` matches at that venue with a known group identity, in deterministic code order. Scores are not required for a finished match's group code to be included. A canonical group identity such as `Group A1` is presented as `A1`. Missing or unrecognized group names are omitted rather than guessed. Outcome entries are not deduplicated and are limited to matches with both scores.

`participatingTeamIds` continues to include the participants of completed, score-complete venue matches and remains the source for selected-country venue highlighting.

### Location behavior

- `locationPrecision: "approximate_city"` identifies a city-level point, not an exact stadium coordinate.
- Missing/unusable coordinates remain null or unavailable; clients must not invent a point.
- Distinct venue items can share coordinates. The client must preserve their independent IDs, outcomes, group codes, and match-history actions.

## Existing endpoint retained: `GET /venues/:venueId/matches`

The paginated completed-match history response remains unchanged and continues to provide each match's home/away teams, scores, league/group identity, and venue details. The map can use it for the selected venue's readable history.

## Compatibility and errors

- This is an additive response-shape change. Existing venue fields and routes remain unchanged.
- No new query parameters or endpoint are introduced.
- Existing centralized API error behavior for unavailable databases, invalid venue IDs, and pagination remains in force.
- A venue may return an empty `groupCodes` list or an empty `homeMatchOutcomes` list when eligible source data is absent; the client must show the venue without fabricating data.
