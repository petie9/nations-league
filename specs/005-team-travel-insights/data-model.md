# Data model: team travel and tournament insights

## Existing source entities

- **Team**: positive `team_id`, name, code. Existing teams and match participants are authoritative.
- **Completed match**: positive `match_id`, `status = FINISHED`, mandatory `kickoff_date`, optional `kickoff_time`, optional positive `matchday`, optional result, home/away team IDs, and optional venue ID. Upcoming matches are excluded from both journey and completed-result breakdown.
- **Venue**: distinct venue ID/name, optional city/country and optional paired coordinates; `location_precision` is `approximate_city` or `unavailable`. Coordinates are usable only when both values are finite and latitude is in [-90, 90], longitude in [-180, 180], and precision is `approximate_city`.

No persisted tables or schema changes are planned. Source constraints remain in the existing schema and importer.

## Derived journey

- **Journey**: selected team; fixed scope `all_completed_matches`; chronological date blocks; transition and within-block leg entries; completeness (`complete`, `partial`, or `unavailable`); nullable `totalKm`.
- **Date block**: one or more matches on the same calendar date. A singleton is ordered even with no kickoff time. For multiple matches on the same date, all must have valid comparable kickoff times; order by UTC timestamp and then match ID for equal times. If any time is missing or invalid, retain the whole date as an explicitly unordered block. Never infer which member is first or last.
- **Leg entry**: for each pair of adjacent ordered singleton blocks use their match IDs, dates and venue identities. A known leg has a numeric `distanceKm`, including 0.0 for shared coordinates; missing/invalid coordinates yield `distanceKm: null` and reason `location_unavailable`. An unordered block produces an `ambiguous_order` entry representing its internal movement and, where neighboring blocks exist, unavailable boundary entries. Boundary entries must not identify a particular member of the unordered block as the endpoint. Thus the representation may group multiple unknown legs but never invents their sequence or length.
- For a same-date group whose times are all valid, split into singleton blocks. When both matches have valid timestamps, their UTC timestamp order takes precedence over their date strings; date-only fallback orders different dates. If those rules cannot establish a consistent ordering of blocks, conservatively return the entire journey as an explicitly unordered block and no known legs. Do not sort an unordered group into an implied journey; any stable listing of its members is labeled unordered.
- **Completeness**: fewer than two matches produces `unavailable` and `totalKm: null`; two or more matches with no known leg also produce `unavailable` and `totalKm: null`. Any known leg plus any unknown leg or ambiguous block produces `partial`; otherwise a journey with at least one known leg is `complete`. `totalKm` is the sum of known raw distances rounded once to one decimal.
- **Distance**: shortest great-circle distance on a mean-radius spherical Earth, radius 6371.0088 km, computed from latitude and longitude (haversine with its intermediate value clamped to [0, 1]). Display leg and total in km to one decimal. Coordinates represent approximate cities, so this is not a measured route or exact stadium distance.

## Derived matchday result breakdown

Each filtered completed match contributes once to a matchday bucket (`matchday` is positive integer or null for unknown). Each bucket records nonnegative integer `homeWins`, `draws`, `awayWins`, and `unknownResults`; classified outcomes are based on the existing stored `result` values, with null result explicitly unknown. Totals for each category equal the sum of its buckets; the category totals plus unknown results equal `completedMatches`. Order numbered matchdays ascending, followed by the unknown bucket. Upcoming matches never contribute. Existing aggregate fields retain their names and meanings.

## UI state and relationships

Tournament filter state and team home/away filter state remain separately labeled and independent. Team selection controls both team results and the all-completed-match journey. In-flight requests must not overwrite a newer selection; changing views destroys charts and map listeners. Loading, empty, unavailable and request-error states clear stale visual and textual results.
