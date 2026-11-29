# Venue Journey UI Contract

## Scope

This is the user-visible contract for the existing Venues journey. The REST endpoint and response schema do not change; the UI continues to consume the existing selected-team journey response.

## Journey map

- Show geographic markers for located journey stops without displaying a stop-order number or a question mark as the marker label.
- Keep journey markers in the dedicated travel overlay. Existing venue markers, selection, and history continue to work independently.
- Draw only the known journey legs already provided by the journey model. Same-coordinate legs remain valid zero-distance legs.
- Do not imply that an approximate-city point is an exact stadium location or that a straight map line is an actual travel route.

## Journey Details

- Do not render the separate ordered list of journey stops.
- Keep the existing From-To distance table with its columns, ordered leg rows, venue/date/match labels, and distance or unavailable reason.
- Keep the existing estimate and completeness context, leg selection controls, and keyboard-accessible values.
- A repeated stop at the same venue remains represented in the corresponding table row, including a final `0.0 km` leg where the source coordinates match.

## Selection and failure behavior

- On a new team selection, render only the current team's journey.
- Clearing selection, navigation, loading, or a request failure must not leave the previous team's route as current.
- Existing unavailable, partial, loading, empty, and error states remain explicit.
