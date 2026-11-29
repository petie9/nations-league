# Research: Visual travel and tournament insights

## Travel geometry and authoritative distance

**Decision**: Extend each non-null venue in the existing team travel response with validated approximate-city latitude, longitude, and location precision. Draw known journey legs in Venues using these response coordinates and retain the existing service's block ordering, distance, and completeness calculations.

**Rationale**: The journey service already has coordinates when it computes each distance, but currently removes them when serializing stops. Returning those same coordinates keeps geometry and distance based on the same journey snapshot, including completed matches with missing scores. Existing `/venues` markers are still used for ordinary venue selection; the travel overlay need not reconstruct route order from them.

**Alternatives considered**: Joining the already-loaded venue list by ID avoids an API addition, but creates a second snapshot and can silently omit a known leg if the list and journey differ. A separate route endpoint or actual-road routing adds complexity and misrepresents the estimate.

## Geographic presentation and interaction

**Decision**: Use a dedicated Leaflet layer group for ordered stops and known connections, non-interactive line geometry below existing marker controls, a numbered compact leg selector that highlights the corresponding connection, and a distinct same-location badge for zero-distance legs. The selected leg has a visible distance; all legs remain available in a keyboard-accessible details table. Distinguish repeated or overlapping legs by their sequence numbers and individual selection, not color alone. Fit valid stops when the selected journey finishes loading; do not override the map's initial venue selection before a country is selected.

**Rationale**: A geography-first view answers where the estimate comes from while preserving venue clicks, wheel handling, keyboard access, and exact values. A line is a schematic link between city points, not a traveled route or an assertion that the drawn line itself is an exact geodesic. Zero-length and overlapping connections cannot be distinguished by ordinary polylines alone.

**Alternatives considered**: A text-heavy timeline repeats the problem the user described. Adding pointer-active polylines or external routing can interfere with existing markers or suggest real travel; map-only tooltips cannot serve keyboard and screen-reader users.

## Lifecycle and failure handling

**Decision**: In Venues, register an immediate navigation cleanup using the existing view abort signal; guard initial asynchronous setup and each selected-country travel request with active state and a request version. Clear the layer and details on selection changes, typed-input clearing, errors, and navigation; display separate loading, empty, incomplete, and failure states. Keep travel details usable if map tiles fail.

**Rationale**: The country picker calls its selection callback both on selection and on clearing or editing an existing selection. The existing Venues setup awaits requests before constructing a map; late setup or travel responses must not create content in a detached view or reintroduce a previous team's journey. Existing Overview already uses the abort-and-version pattern.

**Alternatives considered**: Waiting for all requests before navigation cleanup leaves stale charts and overlays; canceling only the network request does not protect against already-completed or uncancelable responses.

## Matchday goals

**Decision**: Add `goalsByMatchday` to the existing Overview response, grouping the same filtered completed matches used for results. Each bucket carries its matchday, nullable sum of fully recorded score pairs, and counts of known and missing score pairs. Place the unknown-matchday bucket last in the response and separately from the ordered visual.

**Rationale**: Existing outcome grouping and filter construction provide the needed scope; an additive field preserves all current totals and result contracts. `null` distinguishes no known score pair from a real zero, while counts expose partial sums without guessing.

**Alternatives considered**: Deriving goals from outcome counts is impossible, and trusting a precomputed total without both scores could treat incomplete scores as complete. Returning individual matches would duplicate filtering and aggregation in the browser.

## Non-bar visual design and accessible details

**Decision**: Show matchday goals as a point-and-line trend, with distinct incomplete markers, gaps for unavailable values, a separate unknown-matchday entry, and an exact-value accessible table. Retain the existing outcome trend and replace the team's grouped bar chart with two clearly labeled home/away doughnut summaries and exact counts. When no result is classifiable for a role, show its empty or unavailable state rather than a misleading empty ring. Use compact labels and collapsible details.

**Rationale**: These views preserve the existing matchday/outcome and home/away questions while avoiding all bar charts in Overview. Tables expose zero, unavailable, and incomplete values without relying on pointer hover or color.

**Alternatives considered**: Recoloring or stacking bars would still violate the explicit request. A single doughnut cannot faithfully compare both venue roles without extra labeling. A text-only result table would sacrifice the requested visual emphasis.

## Baseline for the prose-reduction criterion

**Decision**: Compare the same unfiltered archive and selected team, Albania, in the pre-change Overview and in the redesigned Overview plus selected-country travel area. Count whitespace-delimited words in default-visible explanatory prose paragraphs, including the estimate caveat and nonnumeric explanatory status text; exclude headings, control labels, metric/count summaries, loading/error/empty states, and collapsed details. Record the included text and counts rather than inferring them from a screenshot.

**Evidence**: On 2026-11-27, the existing built dashboard was opened at 1200 × 600 with the repository's in-memory archive fixture and Albania selected by default. The tournament introduction contained 12 words, the team introduction 18, the team-result explanatory status 9, and the travel estimate note 14: **53 words** total. The requirement's 30% reduction therefore permits at most **37 words** under the same counting rules and state. Recheck the baseline if the source or fixture changes before implementation.

**Alternatives considered**: Counting every visible word would penalize necessary metric labels, accessible values, and error messages rather than measuring explanatory prose. Assuming a reduction without recording a baseline would not verify SC-004.
