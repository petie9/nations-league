# Data Model: Chart Labels and Player Comparison Highlights

## Role result

- Existing result model fields: country name, role (`home` or `away`), `matchesPlayed`, `wins`, `draws`, `losses`, and `unknown`.
- `unknown = matchesPlayed - wins - draws - losses`; all four counts are shown exactly, including zero.
- Presentation state remains `ready` when at least one result is classified, `empty` when no matches exist, and `unavailable` when all completed outcomes are unknown.
- Only `ready` has a doughnut and in-doughnut count overlay. Other states have the existing explanation and visible, accessible counts, not a fabricated diagram.

## Diagram overlay

- Derived, transient presentation of the four labeled role counts, tied to the same current country and applied scope as its diagram.
- Its bounds fit within the doughnut hole and are recalculated after chart layout and resize. Text must not overlap or clip; overlay must not obstruct chart interaction.
- The accessible chart description independently identifies country, role, total and all four counts; avoid duplicate accessible announcements.
- Loading, country/filter changes, failures and disposal remove the previous overlay and its accessible values before new results are shown.

## Player statistic row

- Existing metric contains a label and, for each selected player, raw value and percentile, either available or unavailable.
- Percentile-table comparable value is the same one-decimal number shown in that table. Original-table comparable value is the same number shown by the original-value formatter (at most two decimals).
- Compute the comparison representation consistently with the formatter's rounding rules and without parsing composite or locale-grouped cell text. A finite numeric zero is valid; null, undefined, nonnumeric or non-finite values are unavailable.
- A `greater` outcome is `playerA`, `playerB`, or neither: neither if either side is unavailable or displayed numbers tie; otherwise the side with the numerically larger displayed value.
- The visible original cell continues to contain its original statistic and percentile; the latter does not drive the original-table comparison.

## Presentation transitions

1. When a country or applied result scope changes, clear previous role display, then show only the newest response's overlay or appropriate fallback.
2. When either player changes or becomes unselected, clear both tables and their highlights while the current request is pending.
3. A successful current response rebuilds both tables and derives highlights independently for each table; outdated responses cannot restore old highlights.
4. A failure leaves a visible error and no old counts or player highlights presented as current.
