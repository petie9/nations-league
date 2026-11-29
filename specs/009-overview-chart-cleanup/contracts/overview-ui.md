# Overview UI Contract: Chart Cleanup

## Goals by team

- Do not display the Goals by team panel, its team-goal list/table, its
  treemap, or any selector dedicated to that section.
- Keep the shared Overview filters because the remaining charts use them.
- Do not remove the backend `teamGoals` response as part of this UI change.

## Goals by matchday

- Keep one stacked vertical column per eligible matchday, including
  **Unknown matchday** when complete scores are available.
- Keep **Home goals** as the blue lower segment and **Away goals** as the
  green upper segment; preserve the visible legend.
- Draw the actual filtered numeric value inside each corresponding segment.
  Preserve zero and keep its label identifiable when the segment has no
  height.
- Do not display a separate matchday value table.
- Retain the incomplete-score notice and do not treat an incomplete score as
  zero.
- Give the chart an accessible name and a data-derived description that
  identifies matchday categories and home/away values without recreating a
  visible table.

## Completed match results

- Keep the existing chart and results summary.
- Do not display the duplicate table listing Category, Home wins, Draws, and
  Away wins.
- Preserve a useful accessible chart name, legend, and description.

## Tournament totals and shared behavior

- Keep the Tournament totals table and its existing metrics.
- Keep the shared Overview filters and their existing effects on the
  remaining Overview charts.
- Preserve loading, error, empty, incomplete-score, and navigation cleanup
  behavior; do not leave stale chart values or descriptions.
- Keep remaining content readable at desktop and mobile widths without
  page-level horizontal overflow.
