# Overview and Journey Display Contract

## Overview

The existing Overview response and filter controls remain in use.

- Shared filters continue to apply to match totals, matchday goals, and other currently filtered Overview values.
- `teamGoals` represents full-archive team totals from completed matches with both scores known, regardless of the active Overview filter values.
- The Goals by team chart has no separate filter controls. Changing shared filters for the other charts does not alter its totals.
- The existing `teamGoals` row shape remains unchanged. Its meaning is clarified in `specs/001-nations-league-analytics/contracts/openapi.yaml`.

## Venues: Journey details

The existing journey table retains its three columns and all existing stop and leg details. Human-readable `From` and `To` labels do not include bracketed match IDs such as `[match 2047979]`. Match IDs may remain in internal data used by the map and are not removed from unrelated match-history displays.

## Errors and empty values

Existing Overview loading/error states, zero-goal accessibility, journey empty states, unordered journey explanations, and unavailable-distance explanations are unchanged.
