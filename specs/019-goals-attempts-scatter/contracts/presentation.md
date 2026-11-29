# Presentation Contract

## Overview scatter plot

- Show **Attempts** on x and **Goals** on y with explicit scope: current tournament team-statistics snapshot. Include one point for each eligible team at exact values, including zero, and disclose the excluded-team count.
- For a shared coordinate, show a grouped interaction target with a count. Pointer hover, keyboard focus/activation and touch/click expose all participating teams individually, with exact attempts and goals. Do not rely on color or displace points to distinguish them.
- Plot and details are accessible to assistive technology, have visible keyboard focus, and remain usable at desktop and 390px without page-level horizontal overflow.
- Show loading, empty and error states distinctly; clear old points and details before reloading or on failure, and ignore results after disposal.
- A scatter failure must not remove or alter existing Overview charts; an existing Overview failure must not mask the scatter panel's independent state.

## Venues results

- No Team result filters heading, group/matchday controls, apply/clear controls, applied scope text or filter reset notices are displayed.
- Selecting a country loads its full completed home and away results across all groups and matchdays, including unknown group/day. Upcoming fixtures are excluded.
- Preserve exact four outcome counts, chart placement and accessible descriptions, match totals, selection prompt, separate empty and unknown-only explanations, and existing loading/error behavior.
- Country changes, clears and navigation discard old counts and ignore late responses. Existing map, journey, group charts, selection controls and their error states remain independent.
