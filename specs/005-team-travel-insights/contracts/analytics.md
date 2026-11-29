# Analytics contracts

All routes are under `/api/v1` and retain the existing JSON error envelope and query validation conventions. These are additive changes; existing response fields remain available.

## GET /teams/{teamId}/travel

Returns an unfiltered journey for a positive integer team ID. No query parameters are accepted. Invalid ID or unsupported query: HTTP 400; nonexistent team: HTTP 404; database unavailable: HTTP 503.

```json
{
  "data": {
    "team": { "teamId": 1, "teamName": "Example", "teamCode": "EXA" },
    "scope": "all_completed_matches",
    "distanceUnit": "km",
    "coordinatePrecision": "approximate_city",
    "completeness": "complete",
    "totalKm": 343.6,
    "blocks": [
      {
        "date": "2026-09-24",
        "ordered": true,
        "matches": [
          { "matchId": 101, "kickoffDate": "2026-09-24", "kickoffTime": "2026-09-24T18:45:00Z", "venue": { "venueId": 1, "stadiumName": "Ground A", "city": "London", "countryCode": "ENG" } }
        ]
      },
      {
        "date": "2026-09-28",
        "ordered": true,
        "matches": [
          { "matchId": 102, "kickoffDate": "2026-09-28", "kickoffTime": null, "venue": { "venueId": 2, "stadiumName": "Ground B", "city": "Paris", "countryCode": "FRA" } }
        ]
      }
    ],
    "legs": [
      { "fromBlock": 0, "toBlock": 1, "status": "known", "distanceKm": 343.6, "reason": null }
    ]
  }
}
```

`blocks` and `legs` follow [data-model.md](../data-model.md). `venue` may be null; its location name fields may be null except `stadiumName`. An unordered block has `ordered: false`, multiple matches, and no inferred member order; if date and UTC-time ordering conflict it may cover multiple dates, with `date: null`. Known legs use adjacent block indices and are possible only between ordered singleton blocks with usable coordinates. For missing coordinates, a transition has `status: "unavailable"`, `distanceKm: null`, `reason: "location_unavailable"`. Ambiguous transitions use the adjacent block indices and `reason: "ambiguous_order"`; one additional entry with equal `fromBlock` and `toBlock` represents movement inside each unordered block. Unavailable entries never identify an individual ambiguous endpoint. `totalKm` is null when no known leg exists; otherwise it is the rounded sum of unrounded known legs. `completeness` is `complete`, `partial`, or `unavailable` as defined in the model. An empty journey returns empty arrays and an unavailable total, not a 404 for an existing team.

Consumers display the city-level, great-circle approximation caveat, completeness and all match/leg information in an accessible text alternative. Dates, match IDs, reasons, and explicit unknowns must survive rendering.

## GET /overview

Accepts the existing `league`, `group`, `matchday`, `dateFrom`, `dateTo` filters and preserves the existing totals. Add `data.resultsByMatchday`:

```json
[
  { "matchday": 1, "homeWins": 2, "draws": 1, "awayWins": 1, "unknownResults": 0 },
  { "matchday": null, "homeWins": 0, "draws": 0, "awayWins": 0, "unknownResults": 1 }
]
```

The array includes only filtered completed matches, sorted by matchday with the null bucket last. Each count is a nonnegative integer. The three classified counts per category sum to existing `homeWins`, `draws`, and `awayWins`; unknown counts are shown separately when present, and all categories together sum to `completedMatches`. No completed matches produces an empty array, zero outcome totals and the existing empty-state behavior. Invalid filters preserve existing 400 responses.

## UI interaction contract

The Overview/Teams area has distinct labeled tournament and team-result filters. Selecting a team updates both its existing filtered home/away analysis and its unfiltered travel journey. Result charts show per-matchday and aggregate outcomes and readable alternatives. Map wheel gestures over the map, including its controls and at zoom bounds, do not move the page; wheel gestures outside it retain normal scrolling. Existing map controls, selection, keyboard behavior and tile-error fallback remain available.
