# Research: Overview Goal Distribution Charts

## Existing overview data and filtering

**Decision**: Extend the existing `GET /api/v1/overview` response and
`getOverview` service. Keep the existing Overview filters and derive chart
values from completed match rows.

**Evidence**:

- `backend/src/services/overviewService.js` already applies the shared
  `buildMatchFilter` to the Overview summary and groups completed results by
  matchday.
- The existing `goalsByMatchday` rows retain `scoredMatches` and
  `missingScoreMatches`; totals are computed from matches with both score
  fields present.
- `backend/src/db/migrations/001-initial-schema.sql` stores each match's
  `league_name`, `group_name`, `matchday`, home/away team IDs, and nullable
  non-negative home/away scores. Team identity is available by joining the
  existing `teams` table.
- The archive contains 54 teams and 104 completed matches. The chart data is
  small enough for the existing synchronous SQLite aggregation and current
  response target.

**Rationale**: The same filtered match source keeps the two new charts
consistent with the existing result and goal views, while avoiding drift from
source standings or consolidated statistics. A read-only aggregation needs no
schema or import changes.

**Alternatives considered**: Use `standings.goals_for` or
`team_statistics.goals`; these are not tied to the active date/matchday filters
and can disagree with match-level completed data. Add a dedicated API route;
this would duplicate the existing Overview filters and request lifecycle.

## Treemap visualization

**Decision**: Use `chartjs-chart-treemap` with the existing Chart.js 4 setup.
Configure league as the hierarchy group and team as the leaf, with team goals
as the area key. Keep a complete HTML data table outside the canvas.

**Evidence**:

- The package's [official README](https://raw.githubusercontent.com/kurkle/chartjs-chart-treemap/master/README.md)
  documents a Chart.js treemap controller and element and states compatibility
  with Chart.js v3.8+ and v4+.
- The package's [usage documentation](https://chartjs-chart-treemap.pages.dev/usage/)
  supports hierarchical input using `groups`, a numeric `key`, and scriptable
  per-rectangle labels, captions, and colors.
- The [npm registry metadata](https://registry.npmjs.org/chartjs-chart-treemap/latest)
  reports version 5.0.2, an MIT license, and a Chart.js `>=4.0.0` peer
  dependency, compatible with the project's Chart.js 4.5 dependency.

**Rationale**: This reuses the charting library already in the frontend and
provides hierarchy and proportional rectangles without maintaining a custom
tiling algorithm. Its canvas output is supplemented by a readable table,
including teams with zero goals that cannot receive visible tile area.

**Alternatives considered**:

- D3 hierarchy can calculate squarified layouts and draw them in SVG, but it
  would introduce a separate visualization stack for one chart.
- A custom SVG/canvas treemap would avoid a dependency but require maintaining
  layout, resize, label, and interaction behavior locally.
- Plain Chart.js does not include a treemap controller, so it cannot produce
  the requested hierarchical rectangles without an extension or custom
  renderer.

## Stacked matchday chart

**Decision**: Use Chart.js's existing bar chart with both axes stacked; plot
home goals and away goals as separate datasets.

**Evidence**: The
[Chart.js bar-chart documentation](https://www.chartjs.org/docs/latest/charts/bar.html#stacked-bar-chart)
documents stacked bar charts through the axis `stacked` options. The project
already uses Chart.js 4 and its shared chart factory supports bar charts.

**Rationale**: The reference is a standard stacked column chart; the existing
library already supplies responsive rendering, legends, and the project's
accessible table pattern.

**Alternatives considered**: Keep the line chart or use grouped columns; either
would fail the requested stacked home-versus-away visual comparison. Adding a
second charting package is unnecessary.

## Goal attribution and incomplete scores

**Decision**: For a completed match with both scores present, credit
`home_score` to the home team and `away_score` to the away team. Include only
such matches in both goal charts. Keep and surface the existing count of
completed matches with missing score data.

**Rationale**: Goal totals remain directly auditable against match records;
missing values are never silently presented as zero. A valid score of zero is
included, and a fully scored 0–0 match contributes each team with a zero total.

**Alternatives considered**: Count one known side from a partially scored
match; this could make the two charts' included-match populations differ and
would not meet the spec's requirement to omit incomplete score pairs.

## Scope decisions

- The first image is treated as a treemap visual reference; its economic data,
  labels, and colors are not reused.
- The second image is treated as the stacked home/away matchday layout; its
  sample values and Hungarian placeholder subtitle are not reused.
- The supplied photo-library requirements do not describe the selected
  Overview goal-chart feature and are outside its scope.
