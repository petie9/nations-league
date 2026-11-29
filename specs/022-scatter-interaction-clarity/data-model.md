# Data Model: Scatter Interaction Clarity

- **Team statistic**: Team identity, valid nonnegative attempts and goals; original exact values are unchanged.
- **Displayed position**: Projected x/y coordinates and one or more statistics sharing those exact displayed coordinates. Distinct positions retain independent identities.
- **Nearby choices**: Transient presentation of distinct positions close enough to be ambiguous, each exposing its own team details. No statistics or positions are merged.
- **Focus and detail state**: The currently focused position is visibly marked; pointer, touch, and keyboard inspection can update details without changing source data.

Loading, empty, invalid/excluded, failure, and stale-response handling remain owned by the existing Overview lifecycle.
