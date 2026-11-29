# Data Model: Player Comparison Visualizations

## Existing Comparison

The feature consumes the existing comparison of two distinct selected players. It does not introduce stored data or alter the comparison API.

### Player

| Field | Meaning | Validation / display |
|---|---|---|
| Player identity | Name and existing selection identity | Identify the corresponding series consistently across all charts. |

### Metric Comparison

There are six existing metrics: goals, assists, attempts, completed passes, tackles, and saves.

| Field | Meaning | Validation / display |
|---|---|---|
| Metric key and label | Stable identity and readable name of a statistic | Each metric has its own original-value visualization. |
| Original value for each player | Consolidated statistic total | A finite value, including zero, or unavailable; never convert unavailable to zero. |
| Percentile for each player | Relative standing among players with an available value for that metric | A value in the inclusive 0–100 range, or unavailable. |

## Derived Visualizations

- **Percentile radar**: Existing six metric labels and two player series, using each player's percentile. Unavailable values remain gaps.
- **Original-value mini charts**: One chart per metric, each comparing the two players' original totals on that metric's own scale.
- **Paired percentile chart**: Six metric categories and two player series on the shared 0–100 scale.
- **Accessible descriptions**: Nonvisual text equivalents of each chart's players, metrics, available values, and unavailable-value states. These descriptions do not need to be presented as a visible table.

## Invariants

- The comparison contains two distinct players before charts are rendered.
- The same player identity and visual encoding are used across all charts.
- Original totals are not normalized by appearances.
- Percentiles retain the existing player population and calculation.
- `0` is a valid numeric value; unavailable is distinct and remains unplotted.
