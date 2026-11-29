# Research: Player Comparison Visualizations

## Existing Project Findings

- The player-comparison response already includes both players and six metrics, each with a nullable original value and a nullable percentile.
- The percentile radar is constructed from the existing model and uses a fixed 0–100 radial scale.
- The chart factory currently creates a visible accessible data table by default. Its opt-out mode provides only a generic canvas description, so opting out alone would not meet the feature's accessibility requirement.
- The raw-values table currently formats original totals together with percentiles. The view and model already distinguish unavailable values from numeric zero.
- Chart.js is already a project dependency and is used by existing bar and line visualizations.
- The comparison population and data meanings are established by the current service; changing them is outside scope.

## Decisions

### Reuse existing charting and comparison data

**Decision**: Use the existing Chart.js dependency, chart lifecycle, and comparison response. Do not change backend calculations or add packages.

**Rationale**: The existing response already supplies all required metrics and both representations, and Chart.js is already integrated and tested in the frontend.

**Alternatives considered**: Add a new charting library or a new API response. Both duplicate existing capabilities and add scope without supplying missing data.

### Use independent original-value comparisons and a shared percentile scale

**Decision**: Render one compact two-player chart per original statistic, each with its own value scale. Render percentiles together in a paired horizontal chart with a shared 0–100 scale. Keep the existing radar for a quick profile overview.

**Rationale**: Original totals have different units and ranges, while percentiles share a common scale. This follows the requested visual comparison semantics and avoids a high-volume metric distorting smaller totals.

**Alternatives considered**: Put all raw statistics into one chart with a shared scale, which obscures low-valued metrics; use only the radar, which makes close percentile comparisons harder to read.

### Remove visible data tables but preserve equivalent accessible values

**Decision**: Do not render the raw-value table or a visible chart-data table in the primary view. Provide concise, nonvisual accessible descriptions that identify both players, each metric, its available values, and unavailable values.

**Rationale**: The feature requests a chart-first experience, but the current chart factory's generic description does not expose data. Removing the visible tables must not remove access to the underlying values for assistive-technology users.

**Alternatives considered**: Remove all data descriptions (inaccessible), or retain a visible table (does not meet the requested experience).

## Resolved Unknowns

- No new technical dependencies or external interfaces are needed.
- Responsive arrangement should use the existing page styling conventions and keep charts readable at narrow widths.
- Missing values remain null/unavailable and are never coerced to zero.
