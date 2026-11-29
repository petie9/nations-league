# Contract: Team Result Filter Options

## Planned endpoint

`GET /api/v1/teams/:teamId/result-filter-options`

- `teamId` is a positive integer for an existing team. No query parameters are accepted.
- Returns every distinct `(group_name, matchday)` pair from finished matches where that team is home or away, independent of the currently applied result filters. There is no pagination or fixed row limit.
- A group is its stored nonempty name or `null` when unavailable; matchday is a positive integer or `null`. Preserve a pair where both are null. Duplicate pairs appear once.
- A team without finished matches receives an empty `pairs` array. The array's ordering is not a consumer contract.

Example:

```json
{
  "data": {
    "pairs": [
      { "groupName": "Group A1", "matchday": 1 },
      { "groupName": "Group A1", "matchday": null },
      { "groupName": null, "matchday": 2 }
    ]
  }
}
```

- Use the existing API error envelope: `400 VALIDATION_ERROR` for an invalid team ID or unexpected query parameter, `404 NOT_FOUND` for an unknown team, and `503 DATA_UNAVAILABLE` when the database is unavailable.
- Existing `/api/v1/teams/:teamId/results` query parameters and response shape remain unchanged.

## UI interaction contract

- No country: show the selection prompt; no country-specific choices or results. Retain the last applied scope only internally.
- Loading/error: do not expose prior country's specific options; show loading or an understandable error. Disable Apply until facets are ready; other venue insights remain usable.
- Ready: group options are All groups plus distinct named pairs. Matchdays are All matchdays plus distinct known values in the draft group scope, sorted numerically. A country with no finished matches has only unrestricted options, an explanatory message, and empty role displays.
- Apply validates the current draft group and matchday against current facets; it changes only the result scope. An invalid or tampered selection is rejected visibly, never silently applied.
- Draft group changes update draft matchdays without changing applied results; identify the applied scope whenever draft differs.
- Country changes discard unsubmitted edits and reconcile the retained applied scope group first, then matchday. Controls reflect the reconciled scope; announce each reset. Clearing result filters applies both unrestricted choices without changing country.
- Option/result requests and deferred callbacks cannot update the UI after the selected country changes or the view is disposed.
