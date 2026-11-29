# Data Model: Shot Conversion Chart

## Team statistic

Existing validated team identity, aggregate attempts and goals from the same snapshot as the scatter.

## Conversion row

- Eligible when attempts are positive; includes team identity and the existing one-decimal conversion string.
- Sort by displayed rate descending; equal displayed rates use team name then team ID.
- Bar length is the displayed rate divided by the largest displayed rate; all-zero values use zero length.
- Teams with zero attempts are identified separately as unavailable. Invalid or missing source values retain existing exclusion handling.
- No new persistent state or endpoint.
