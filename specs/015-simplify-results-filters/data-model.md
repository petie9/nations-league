# Data Model: Simplified Results Filters and Charts

No persisted data model or schema changes are planned.

## Tournament group

| Attribute | Meaning |
|-----------|---------|
| `groupName` | Existing standings group name, e.g. `Group A1`, used as the team filter value. |
| `leagueName` | Existing parent league; the group name identifies it in the current archive. |

The current archive uses the same group names in standings and matches. An empty selection means all groups.

## Applied team-result scope

| Attribute | Meaning and validation |
|-----------|------------------------|
| `teamId` | Selected existing team; required to request team results. |
| `group` | Optional exact group name. |
| `matchday` | Optional positive integer, normalized by the existing filter form. |

No league or date restriction is sent by this UI. Applying a new scope replaces the previously applied group and matchday. Reset empties both; a team change retains the applied scope. Unsubmitted edits are not implicitly applied.

## Completed match and role aggregates

The existing service considers only finished matches in the scope, classifying each from the selected team's home or away perspective. For each role:

| Field | Invariant |
|-------|-----------|
| `matchesPlayed` | Nonnegative number of completed matches in that role. |
| `wins`, `draws`, `losses` | Nonnegative classified result counts. |
| `unknown` | Derived as `matchesPlayed - wins - draws - losses`; nonnegative under valid source data. |

The four outcomes sum to `matchesPlayed`. Missing scores are represented as unknown, not as wins, draws, or losses. Each role always shows all five values.

## Role display states and transitions

- **Loading**: Previous charts and values are cleared; loading status is shown.
- **Ready**: At least one classified outcome exists; show chart and all five counts.
- **Empty**: `matchesPlayed` is zero; show an empty message and five zeros without a misleading chart.
- **Unavailable**: Matches exist but no outcomes are classifiable; show an explanatory message, total, zero classified counts, and unknown total without implying no matches.
- **Error**: Clear charts and values and show the error. A superseded response or a response after cleanup cannot replace current state.

## Overall overview

The overview uses the existing tournament aggregates over the whole archive with no active overview filter. Team-result scope changes do not alter overview aggregates or their rendering.
