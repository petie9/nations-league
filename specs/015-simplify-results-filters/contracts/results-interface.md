# Interface Contracts: Simplified Results Filters and Charts

## Overview user interface

- No `Tournament filters` heading or overview-wide form is displayed.
- Goals by team, goals by matchday, completed match results and their summaries use overall tournament data.
- The independent embedded team filter changes only the team results, not overview content.
- Loading failures remain visible; loading and cleanup do not leave outdated chart values.

## Home and away results user interface

- The national team selector and a form with `Group`, `Matchday`, `Apply filters`, and `Clear` remain available. No league or date controls are shown.
- `Group` includes `All groups` and existing group names; matchday is optional and must be a positive integer when supplied.
- Applying filters requests only the active group and matchday; changing team retains the applied filter values. Clear resets both to unrestricted.
- Each Home/Away region has a readable total and a labeled key with Wins, Draws, Losses and Unknown, including zeros. The standalone result table is absent.
- Values are available without color, to keyboard and assistive-technology users, and remain present for empty and all-unknown results. The chart's accessible text must not refer to a removed table.
- Loading/error states clear stale counts and charts; errors are communicated. Narrow screens must not introduce page-level horizontal overflow.

## Existing HTTP interface (unchanged)

- `GET /api/v1/overview` returns the existing overall overview envelope when called without query parameters. Existing optional query support remains available to other callers.
- `GET /api/v1/teams/{teamId}/results?group={groupName}&matchday={matchday}` accepts either optional parameter independently. The changed UI does not send league or dates; existing API parameters remain supported.
- The successful team response has `data.team`, `data.home` and `data.away`; each role contains `matchesPlayed`, `wins`, `draws`, and `losses`. The UI derives unknown as the difference between total and classified counts. Refer to [data-model.md](../data-model.md) for invariants and states.
- The server continues validating inputs and reporting errors using existing conventions. No endpoint, response shape, or persistent data change is introduced.
