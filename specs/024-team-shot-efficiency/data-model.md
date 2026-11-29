# Data Model: Team Shot Efficiency

## Existing team statistic

- Identity: team ID, name and code.
- Totals: finite non-negative goals and total attempts, validated by the existing snapshot source.
- Relationship: each team contributes one existing scatter point; shared locations retain separate teams.

## Derived conversion

- Derived per team from that team's original totals: goals / attempts × 100.
- Positive attempts: display the percentage to one decimal, without a 100% cap.
- Zero attempts: unavailable regardless of goals.
- No persisted state, new source field, or changes to point coordinates.
