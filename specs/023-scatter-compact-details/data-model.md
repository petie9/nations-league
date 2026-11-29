# Data Model: Compact Scatter Details

- **Team statistic**: Team identity and valid nonnegative attempts and goals; original exact values are unchanged.
- **Displayed position**: Projected coordinates and one or more statistics sharing those exact coordinates. Distinct positions retain identities and coordinates.
- **Temporary details**: A transient view of the focused position or positions near a pointer/touch target, preserving every team's exact values.
- **Exclusion status**: The current snapshot's excluded-team count; zero is omitted visually, nonzero is disclosed.

The existing Overview lifecycle owns loading, empty, failure, navigation, and stale-response behavior.
