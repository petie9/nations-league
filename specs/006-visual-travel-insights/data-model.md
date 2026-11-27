# Data model: Visual travel and tournament insights

These are derived read models; source matches, venues, teams, and archive data are not modified. No database migration or persisted journey is required.

## Team journey and mapped stops

The existing journey retains its team, `scope`, distance unit, completeness, total, ordered or unordered match blocks, and indexed legs as defined in the [previous journey model](../005-team-travel-insights/data-model.md). Each non-null stop venue gains:

| Field | Type | Meaning and validation |
| --- | --- | --- |
| `latitude` | number or null | Approximate host-city latitude in -90..90; null if unavailable or invalid. |
| `longitude` | number or null | Approximate host-city longitude in -180..180; null if unavailable or invalid. |
| `locationPrecision` | `approximate_city` or `unavailable` | `approximate_city` only if both coordinates are valid; otherwise `unavailable` with both coordinates null. |

A null venue remains null. Known legs use the existing adjacent ordered singleton blocks; their coordinates must be present. Unordered blocks may expose individually located stops but MUST NOT receive an invented internal order or a connecting known line. An unavailable leg, including a self-leg representing an unordered block, has no geographic connection. Equal coordinates are a valid known zero-distance leg, including for different venue IDs. Repeated or overlapping known legs retain their separate block indices and can be individually selected.

The map state is derived from one selected team's response: stops, known leg geometry, selected leg index, completeness, and total. A new selection or clear operation replaces rather than merges this state. Geographic links are schematic, not actual routes; authoritative distances remain the existing spherical estimates rounded after summation.

## Matchday goal bucket

Each filtered completed match belongs to exactly one `goalsByMatchday` bucket, including a `null` matchday bucket when necessary.

| Field | Type | Meaning and validation |
| --- | --- | --- |
| `matchday` | positive integer or null | Existing matchday; null is the separate unknown group. |
| `goals` | nonnegative integer or null | Sum of `home_score + away_score` for matches with both scores; null if none have both scores. |
| `scoredMatches` | nonnegative integer | Number of completed matches in the bucket with both scores. |
| `missingScoreMatches` | nonnegative integer | Number of completed matches in the bucket missing either score. |

`scoredMatches + missingScoreMatches` is the bucket's completed match count. A 0-0 match is a known pair contributing zero. `goals` can be zero only when `scoredMatches > 0`; `goals` is null exactly when `scoredMatches = 0`. A bucket is complete when `missingScoreMatches = 0`, partial when both counts are positive, and unavailable when `scoredMatches = 0`. A partial numeric value is the known-score subtotal, not a complete total.

Known matchdays sort numerically; the unknown bucket is last and is displayed separately rather than appended to the chronological goal trend. Empty filters produce no buckets. Existing outcome buckets and aggregate fields remain unchanged.

## Home/away result presentation

Each role retains `matchesPlayed`, wins, draws, and losses from the existing team result response. For display, `unknown = matchesPlayed - wins - draws - losses` identifies completed matches without a classifiable score pair. It is not a new win/draw/loss category. Each role's ring and nonvisual values must make any unknown count explicit. Zero played is an empty state; played with zero classifiable outcomes is an unavailable result breakdown, not a meaningful all-zero chart.

## UI state transitions

1. **Unselected**: show the country prompt; no team journey overlay or values.
2. **Loading(team, version)**: clear the previous team's overlay and details before requesting the new journey.
3. **Ready(team, version)**: only the current active version may render stops, known legs, exact values, and complete/partial/unavailable status.
4. **Failure(team, version)**: remove stale journey content and show the request failure; venue selection and match history remain usable.
5. **Clear or navigation**: increment the version, clear or destroy the overlay, and prevent any late completion or late initial setup from rendering into a detached view.

Overview independently applies the same loading/version/cleanup behavior to both its result and goal visuals. Tournament filters and the separate team-result filters remain independent of Venues country selection.
