# Overview Calendar and Chart Contract

## Request

`GET /api/v1/overview`

Existing query parameters remain unchanged: `league`, `group`, `matchday`, `dateFrom`, and `dateTo`. The calendar uses this same Overview filter scope; no new selector or endpoint is introduced.

## Response Additions

The existing `{ "data": ... }` response gains:

```json
{
  "calendarRange": {
    "startDate": "2026-09-24",
    "endDate": "2026-10-10"
  },
  "goalsByDate": [
    { "date": "2026-09-25", "goals": 3 },
    { "date": "2026-09-28", "goals": 0 }
  ]
}
```

- `calendarRange` is either an object with inclusive ISO date bounds or `null` if there is no dated archive range or active date bounds do not overlap it.
- With no date bounds, the range spans the earliest and latest dated match in the archive. `dateFrom` and `dateTo` narrow those bounds and are clamped to the archive. League, group, and matchday filters change daily values but not the default tournament-wide range.
- `goalsByDate` is sorted ascending and contains one row per date with at least one eligible match. Each value is the sum of both teams' goals across all eligible matches that date. A fully scored 0–0 match contributes a zero-valued row.
- Only `FINISHED` matches with both scores present and a non-null date contribute. Upcoming, incomplete-score, and undated matches are excluded.
- The frontend fills missing dates in the inclusive range with zero-valued cells. If `goalsByDate` is empty, the calendar shows the specified empty state rather than treating missing data as known zeroes.

## UI Contract

- Voronoi country-code/goal labels appear only when their text bounds fit within the cell; accessible cell details always retain team identity and goal total.
- The home/away results table is absent. Each doughnut chart and its immediate visible key communicate the completed-match total and Wins, Draws, Losses, and Unknown counts, including zero.
- Each calendar date is represented once. Users can obtain the exact date and goal total with pointer and keyboard interaction; the color legend explains the ordered scale, and zero remains distinguishable without color alone.
- Filter changes, empty results, and errors do not leave stale chart or calendar values visible.
