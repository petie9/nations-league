# Research: Shot Conversion Chart

## Presentation

- **Decision**: Use a labeled horizontal bar list in the same panel as the scatter, side by side where space permits and stacked on narrow screens.
- **Rationale**: Names and percentages remain visible without relying on pointer inspection or color; a bounded scroll area accommodates all teams.
- **Alternatives considered**: A second scatter obscures individual conversion comparisons; a fixed top-N chart hides teams.

## Data and scale

- **Decision**: Reuse the existing snapshot and conversion formatter. Sort and size by displayed one-decimal rates; use integer arithmetic for normalized lengths so very large values do not overflow.
- **Rationale**: The bars and labels remain consistent with existing scatter details, including unusual finite data.
- **Alternatives considered**: A new request risks mismatched snapshots; floating-point normalization may overflow for valid source values.

## Accessibility and states

- **Decision**: Use a readable named list with a keyboard-focusable scrolling region, separately identify zero-attempt teams, and share the existing status and request lifecycle.
- **Rationale**: Values remain accessible without relying on bars alone and failures cannot leave an older comparison presented as current.
- **Alternatives considered**: A canvas-only graphic would require an additional equivalent text presentation.
