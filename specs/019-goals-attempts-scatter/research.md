# Research: Goals and Attempts Scatter Plot

## Aggregate data source

**Decision**: Read `goals` and `attempts` from each team's existing `team_statistics` row, left-joined from `teams`. Return a valid-point array plus the number of excluded teams from a dedicated unfiltered overview-related endpoint.

**Rationale**: Both metrics are imported from the same consolidated team summary and stored together. Attempt counts cannot be reconstructed from the match-score archive; match-based goals would introduce a different data scope. A left join includes teams with a missing statistics row in the exclusion count.

**Alternatives considered**: Deriving goals from matches mixes sources; an inner join silently loses teams; assuming missing values are zero invents points.

## Request and lifecycle isolation

**Decision**: Load the plot independently of the current Overview request with a separate status and guarded asynchronous lifecycle.

**Rationale**: The existing `/overview` endpoint and charts should remain usable if this new data is unavailable, and a plot failure must not clear unrelated panels. Existing navigation uses cancellation/active guards; follow that pattern and surface errors.

**Alternatives considered**: Extending the existing all-or-nothing Overview payload couples plot failure to unrelated visualizations; silently substituting an empty plot hides failures.

## Accessible exact-coordinate points

**Decision**: Use a result-specific responsive SVG scatter plot with axes, one circle per team, and one keyboard-focusable hit target per exact coordinate group. Hover, focus or click/tap presents all team names and values at that coordinate in a visible and accessible details region.

**Rationale**: Coincident points must remain at their true numeric coordinates yet be individually discoverable by pointer, touch, keyboard and assistive technology. A group hit target prevents a topmost point from hiding other teams. SVG follows existing visualization patterns and permits explicit focus and labeling without a new dependency.

**Alternatives considered**: Jitter changes numeric coordinates; a canvas tooltip for only the nearest point can hide overlapping teams and does not by itself provide keyboard access; color alone cannot identify a team.

## Unrestricted results

**Decision**: Remove only the result-filter interface and option request from the Venues result view, and call the existing results endpoint with no query filters. Preserve its backend filtering and options endpoints for other consumers.

**Rationale**: The existing no-filter query already selects completed home or away matches without excluding missing group or matchday. Keeping the API avoids unrelated breaking changes; retaining request invalidation prevents stale country data.

**Alternatives considered**: Removing server-side filtering would change a public interface beyond the request. Defaulting to a numbered matchday would exclude valid matches.

## Validation strategy

**Decision**: Combine service/integration and model tests with existing isolated-browser fixtures, then run related regression and performance checks. Rewrite filter-specific UI scenarios to assert unrestricted behavior while retaining backend filter tests and unrelated venue/chart coverage.

**Rationale**: Pure model tests cannot validate visual coordinates, duplicate-point interaction, accessibility or navigation races; browser tests alone cannot prove exact source rows and exclusions.
