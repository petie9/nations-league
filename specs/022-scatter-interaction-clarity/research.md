# Research: Scatter Interaction Clarity

## Local selection and focus

**Decision**: Bound existing nearest-point hit regions to a small local area around each position. Keep the region invisible, and place the visible keyboard focus indication on the actual marker.

**Rationale**: The current unbounded nearest-point regions cover blank chart areas and their focus stroke causes the visible polygons. A bounded region preserves familiar pointer selection without indicating a selection far from data.

**Alternatives considered**: Removing pointer targets entirely would make small markers difficult to select; replacing the chart is unnecessary if its existing comparison and accessibility can be preserved.

## Very close positions

**Decision**: When positions are too close for reliable independent pointer or touch selection, present explicit, individually operable nearby-position choices containing exact team details. Retain independent keyboard-focusable positions.

**Rationale**: A nearest-point region can be narrower than a physical touch coordinate and cannot reliably select a middle point. A choice makes intent explicit without changing or combining source positions.

**Alternatives considered**: Enlarging targets alone still leaves ambiguity; moving or merging positions misrepresents data.

## Shared appearance

**Decision**: Use the same marker size and ordinary border as individual markers, with a different color and subtle interior feature. Explain the feature in the legend.

**Rationale**: An interior feature distinguishes shared markers without relying solely on color or the previous heavy oversized outline.

**Alternatives considered**: Color alone would not meet accessibility requirements; the previous larger outlined circle is too visually dominant.
