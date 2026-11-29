# Research: Team Goal Visualizations

## Decisions

### Team-level Voronoi treemap

- **Decision**: Use `d3-voronoi-map@2.1.1` to lay out individual country cells.
  The input is a flat list of teams; league names are not used to create
  hierarchy or regions. Keep the SVG and its labels in a dedicated frontend
  component.
- **Rationale**: The project describes itself as a D3 plug-in for a map
  (one-level treemap) based on Voronoi tessellation and weighted cells. This
  directly matches the requested one-cell-per-country view. It is BSD-3-Clause
  licensed and documents support for D3 versions 4 through 6. The current
  application has no D3 dependency, so use the smallest compatible D3 modules
  rather than adding the full D3 bundle.
- **Alternatives considered**:
  - `d3-voronoi-treemap`: supports hierarchical regions, but league grouping is
    explicitly not wanted.
  - The existing `chartjs-chart-treemap`: produces rectangular treemap cells,
    not Voronoi cells.
  - A hand-written weighted Voronoi layout: rejected because the iterative
    geometry, convergence, and clipping logic would add unnecessary
    correctness and maintenance risk.
- **Constraints**: The package documents an iterative layout with a finite
  iteration limit and convergence threshold. Configure the layout so every
  positive-goal team remains represented, use deterministic initial positions,
  and verify the resulting cell-area ratios against the input weights. Zero
  goal teams cannot have truthful positive-area cells; keep them in the linked
  accessible data table instead.

### Matchday streamgraph

- **Decision**: Build the streamgraph as SVG paths using `d3-shape@2.1.0`,
  with `stackOrderInsideOut` and `stackOffsetWiggle`.
- **Rationale**: D3's official stack documentation recommends the wiggle
  offset with inside-out ordering for streamgraphs. `d3-shape` supplies only
  drawing and stack primitives, so it fits the existing vanilla JavaScript
  frontend without adding a charting framework.
- **Alternatives considered**:
  - A stacked bar chart does not provide the requested streamgraph form.
  - A custom baseline or custom stacking algorithm would duplicate a
    well-established D3 primitive.
- **Constraints**: The wiggle baseline is offset, so a layer's vertical
  position is not an absolute goal value. Communicate that band thickness
  represents goals and provide exact country-by-matchday values in a
  readable, linked data table and in pointer/focus details.

### Data and filtering

- **Decision**: Extend the existing filtered Overview response additively with
  per-country, per-matchday goal subtotals. Keep the current `teamGoals`
  aggregate as the treemap source and do not add a database migration.
- **Rationale**: The existing API already computes filtered team totals from
  completed matches with both scores. The current matchday goal aggregate has
  only tournament-wide home/away totals, so it cannot produce country layers.
  A grouped query over the existing score and team data is sufficient.
- **Rules**:
  - Count a score pair only when both scores are present and the match is
    completed.
  - Apply the same Overview filters to the new aggregate and existing totals.
  - Preserve zero-goal teams that participate in the selected, fully scored
    match population in `teamGoals`; omit them from positive-area geometry but
    include them in the data table.
  - Return unknown-matchday subtotals to keep API totals reconcilable, but
    exclude the null matchday bucket from the chronological streamgraph.
  - Fill missing numbered country/matchday combinations with zero in the
    frontend data model.
  - Do not reintroduce the removed Tournament totals section.

## Sources

- [d3-voronoi-map README](https://github.com/Kcnarf/d3-voronoi-map) — one-level
  Voronoi map, weight/layout configuration, and supported D3 versions.
- [d3-voronoi-map npm metadata](https://registry.npmjs.org/d3-voronoi-map/latest)
  — version 2.1.1, package entry points, dependencies, and BSD-3-Clause
  license.
- [D3 stack documentation](https://d3js.org/d3-shape/stack) — stack ordering
  and offset behavior; recommends inside-out ordering with wiggle offset for
  streamgraphs.
- [d3-shape 2.1.0 npm metadata](https://registry.npmjs.org/d3-shape/2.1.0) —
  module entry point and BSD-3-Clause license.
- [Existing Overview API contract](../001-nations-league-analytics/contracts/openapi.yaml)
  — current `teamGoals` and `goalsByMatchday` response fields.
- [Existing Overview service](../../backend/src/services/overviewService.js)
  — filtered aggregates and completed-score eligibility.
- [Existing Overview view model](../../frontend/src/utils/overview.js) and
  [browser regression](../../frontend/tests/performance/overviewVisualBrowser.mjs)
  — current chart, filtering, and browser-test conventions.

## Risks and mitigations

- `d3-voronoi-map` is an older D3 plug-in. Keep it isolated in the treemap
  component, pin the selected compatible major versions, and verify production
  bundling before integrating the view.
- Weighted Voronoi cells are computed iteratively and are an approximation.
  Bound iterations, seed initial positions deterministically, test representative
  small and large weights, and always make exact totals available in the data
  table.
- A streamgraph's offset baseline can be misread as an absolute vertical
  scale. Label the chart, explain that thickness represents goals, and expose
  exact values independently.
