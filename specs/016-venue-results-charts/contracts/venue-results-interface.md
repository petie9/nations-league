# Interface Contracts: Venue Results Charts and Simplified Filters

## Overview user interface

- The Tournament filters heading and form, the Home and away results section, and its national-team selector are absent.
- Remaining overview charts and summary show overall tournament data; selection or filtering in Venues does not change them.
- Loading failures remain visible and normal view cleanup remains effective.

## Venues user interface

- The existing `Search for a country` picker is the only country selector for venue insights and relocated home/away results. Initially, after editing a selected country, and after `Clear selection`, the results area prompts for a country and displays no old result values.
- Selecting a country starts loading both roles for that same team; selecting another or clearing it immediately removes previous results. Existing map highlights, travel, standings and group-goal behavior remain available.
- The result filter form offers `Group`, `Matchday`, `Apply filters`, and `Clear`, but no league or date controls. Group has `All groups` and existing group names; matchday is optional and positive when present.
- Apply uses the selected country with the current group/matchday scope across all dates. Result-filter clear removes both restrictions without clearing the country; switching country retains the applied scope. Result filters do not alter the other venue insights. If no country is selected, applying changes only the applied scope.
- Each Home/Away region provides a readable completed-match total and labeled Wins, Draws, Losses and Unknown counts, including zeros. No separate home/away results table is shown. Role identities and exact values are available without relying on color and to keyboard/assistive-technology users.
- Empty and all-unknown states are distinguishable and retain exact applicable counts. Loading/error/clear states remove stale data; late results cannot overwrite the current country or filter. Errors in results do not disable other venue insights.
- Affected controls and results work on narrow screens without horizontal page overflow. Existing venue-map circular markers are unchanged.

## Existing HTTP interface (unchanged)

- `GET /api/v1/overview` returns existing overall aggregates when called without filters; optional filtering remains available to other consumers including Venues group goals.
- `GET /api/v1/teams/{teamId}/results?group={groupName}&matchday={matchday}` accepts either optional parameter independently. This UI sends neither league nor dates; existing API parameters remain supported.
- A successful result response contains `data.team`, `data.home` and `data.away`; each role contains `matchesPlayed`, `wins`, `draws`, and `losses`. The UI derives unknown from the difference between total and classified results. See [data-model.md](../data-model.md) for invariants and states.
- Existing input validation and error reporting are preserved. No endpoint, response shape, or persistent data change is introduced.
