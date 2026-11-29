# Research: Compact Scatter Details

## Interactions

**Decision**: Use a temporary compact overlay inside the chart area. Hover or tap of very close positions shows all nearby teams and their exact values together; keyboard focus shows the focused position's values. Dismiss on pointer departure, blank/outside tap, or Escape as appropriate.

**Rationale**: A subpixel position cannot reliably be tapped on its own. Showing nearby exact values together avoids an intrusive chooser while preserving information; keyboard focus remains independent.

**Alternatives considered**: The current persistent button list adds clutter. Moving or merging points misrepresents data, and single-target-only touch leaves middle points inaccessible.

## Marker and context

**Decision**: Give shared positions a dark-green fill, equal radius, and no center mark. Remove the visible snapshot and legend text, retain accessible shared-position names, and visibly disclose exclusions only when nonzero.

**Rationale**: This follows the screenshot and user's explicit appearance request without hiding genuine data-quality warnings.

**Alternatives considered**: Keeping the legend or center dot contradicts the request; removing all exclusion reporting hides data quality issues.

## Overlay bounds

**Decision**: Constrain the overlay to the chart width and height and allow scrolling for unusually many teams. Keep a live detail announcement and direct keyboard target names.

**Rationale**: Narrow screens and long names must remain readable without page overflow.

**Alternatives considered**: Unbounded floating text can clip or overflow; a persistent full-width list recreates the unwanted presentation.
