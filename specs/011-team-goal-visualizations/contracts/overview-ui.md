# Overview UI Contract: Team Goal Visualizations

## Goals by team

- Render one Voronoi cell for each country with a positive filtered goal
  total. A cell's area is weighted by that total.
- Do not create league-level regions, league labels, or a chart-specific
  league selector. The existing shared Overview filters remain available.
- Identify each positive cell by country/team and exact goal count, using
  readable labels or an equivalent focus/hover detail where space is limited.
- Provide an associated accessible HTML data table containing every team in
  the selected fully scored completed-match population, including zero-goal
  totals.
- Preserve the shared Overview filters and loading, error, and no-data
  behavior. Recompute the layout when data or the chart's available size
  changes; clean up observers and SVG handlers when the view is left.

## Goals across matchdays

- Render a streamgraph with numbered matchdays in ascending order on the
  horizontal axis and goals on the vertical axis.
- Give each country its own series and color; zero-value combinations remain
  zero rather than being dropped from its data.
- Explain that band thickness represents goals because the wiggle baseline
  shifts the layers vertically.
- Provide an associated accessible table with exact country-by-matchday
  values. Hover and keyboard focus should expose the same exact value and
  country/matchday identity when an interactive detail is present.
- Exclude unknown matchdays from the chronological chart, and disclose their
  goals in the data alternative when any exist.
- Preserve shared Overview filters and the existing loading, error, and
  no-numbered-matchdays behavior.

## Shared behavior and exclusions

- Changing filters updates both visualizations from the same API response.
- A filter yielding no eligible completed, fully scored matches displays a
  clear no-data state and no stale chart.
- The removed Tournament totals section remains absent.
- Do not alter unrelated Overview result charts or team-comparison views.
- Support the existing responsive layouts and avoid horizontal page
  overflow at the repository's desktop and mobile browser-test viewports.
