# Analytics and interaction contracts

Existing API fields, errors, filter validation, and status codes remain compatible. These additions extend the [published API](../../001-nations-league-analytics/contracts/openapi.yaml), which must be updated during implementation.

## `GET /api/v1/overview`

Accepts the existing `league`, `group`, `matchday`, `dateFrom`, and `dateTo` filters. Add `data.goalsByMatchday` without changing existing fields or `resultsByMatchday`:

```json
{
  "data": {
    "goalsByMatchday": [
      { "matchday": 1, "goals": 5, "scoredMatches": 2, "missingScoreMatches": 0 },
      { "matchday": 2, "goals": 0, "scoredMatches": 1, "missingScoreMatches": 1 },
      { "matchday": 3, "goals": null, "scoredMatches": 0, "missingScoreMatches": 1 },
      { "matchday": null, "goals": 2, "scoredMatches": 1, "missingScoreMatches": 0 }
    ]
  }
}
```

The object shown is an excerpt: existing `data` fields remain present. Counts cover only filtered completed matches. Goals sum both scores only for matches with both recorded; a partial subtotal is identified by `missingScoreMatches > 0`. A null goal value means no complete score pair in that bucket. Known matchdays are ascending; a null matchday, if present, is last. No completed matches yields `[]`. Existing invalid-filter responses remain unchanged.

## `GET /api/v1/teams/{teamId}/travel`

The route remains unfiltered and preserves all fields and semantics in the [existing journey contract](../../005-team-travel-insights/contracts/analytics.md). Add `latitude`, `longitude`, and `locationPrecision` to each non-null `blocks[].matches[].venue`:

```json
{
  "venueId": 1,
  "stadiumName": "Ground A",
  "city": "London",
  "countryCode": "ENG",
  "latitude": 51.5072,
  "longitude": -0.1276,
  "locationPrecision": "approximate_city"
}
```

Both coordinates are finite numbers in their respective geographic ranges only for `approximate_city`; otherwise both are null and precision is `unavailable`. A null venue remains null. Existing `blocks`, `legs`, `distanceKm`, `totalKm`, completeness, chronological uncertainty, rounding, validation, and error responses are unchanged. Coordinates represent approximate cities, not actual stadium points.

## UI interaction

- **Venues**: No country means no journey. Selecting or clearing the existing country picker replaces the journey state and leaves venue browsing and group history intact. Stop and leg numbering, an individual leg selector, estimated total, completeness, and distance are available without color-only or pointer-only interaction. Known zero-distance and overlapping legs remain individually identifiable. Unavailable legs have reasons and never create invented geographic links.
- **Overview**: A filtered goals-by-matchday line or point trend separates missing matchday from the ordered series and labels partial or unavailable values. Outcome counts by matchday and overall, tournament totals, and independently filtered team home/away counts remain accessible. Team home and away use non-bar graphics, including explicit unknown-result counts where applicable. No bar chart is rendered in any Overview state.
- **Details and feedback**: Visible labels retain units, estimate and completeness; keyboard-reachable collapsed details provide all exact values. Loading, no data, incomplete data, and errors replace stale content. Tile failure leaves journey details and venue history available.
- **Navigation**: Changing selection, clearing the picker, or leaving a view immediately invalidates pending responses and releases map/chart resources. Existing map zoom, wheel containment, marker click behavior, and mobile navigation remain usable.
