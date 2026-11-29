# Data Model: Venue Results Charts and Simplified Filters

No persisted data model or schema changes are planned.

## Selected country

The existing Venues picker supplies either a team with `teamId`, `teamName`, `leagueName`, and `groupName`, or no selection. Its team identity drives venue highlights, travel, group insights and both role results. Editing or clearing the selected picker value removes the active team; it must invalidate pending result requests.

## Tournament group and result scope

| Attribute | Meaning and validation |
|-----------|------------------------|
| `groupName` | Existing rankings group name, e.g. `Group A1`; identifies the league in the current archive. |
| `group` | Optional exact selected group; empty means all groups. |
| `matchday` | Optional positive integer, normalized by the existing filter form. |
| `teamId` | Active picker team ID; required for a results request. |

No league or date restriction is sent by this result UI. Applying replaces the currently applied group and matchday. Clearing the result form resets both without changing the selected country. A country change retains the applied filters, even if they yield no matches; unsubmitted form edits do not implicitly become active. Applying filters with no selected country updates the applied scope without requesting team results.

## Completed match and role aggregates

The existing service considers finished matches in the scope, classifying each from the selected team's home or away perspective. For each role:

| Field | Invariant |
|-------|-----------|
| `matchesPlayed` | Nonnegative number of completed matches in that role. |
| `wins`, `draws`, `losses` | Nonnegative classified result counts. |
| `unknown` | `matchesPlayed - wins - draws - losses`, nonnegative for valid source data. |

The four outcomes sum to `matchesPlayed`. Missing scores produce unknown outcomes, not wins, draws or losses. Each resolved role state presents all five values.

## Result display states and transitions

- **Unselected**: No selected country; show a prompt, with no prior chart or counts.
- **Loading**: A selected team or applied scope changed; clear prior output immediately and show loading.
- **Ready**: At least one classified outcome exists; show chart and all five values.
- **Empty**: No completed matches; show the role-specific empty message and five zeros without a misleading chart.
- **Unavailable**: Matches exist but none are classifiable; explain the situation and show total, zero classified counts, and unknown total.
- **Error**: Clear role output and show a result-specific error; other venue insights remain usable.
- **Disposed**: Navigation or abort invalidates pending work and destroys result charts.

Country changes, including `null`, filter applies and resets advance the request generation. Only a response for the active view and current generation may update result output.

## Overall overview

The remaining overview charts and summary use existing tournament aggregates over the whole archive. Venue country selection and result filters do not alter overview aggregates or the existing venue map, journey, standings or group-goal scopes.
