# Overview UI Contract: Matchday Results Trends

## Completed match results

- Keep the existing completed-results chart and its overall home-win,
  draw, away-win, and unknown-result information.
- Keep the existing overall completed-results summary.
- Add a directly associated **Total wins by matchday** bar chart.
- Each bar's total is the sum of known home and away wins for that matchday.
- For a numbered matchday with the immediately preceding numbered matchday
  in the current filtered data, show the signed difference above the bar:
  `+N`, `-N`, or `0`.
- Show `N/A` when the first numbered matchday has no baseline, the exact
  preceding numbered matchday is absent, or the category is an
  unknown-matchday bucket. Do not compare across a gap.
- Keep the total and change information available through an accessible,
  data-derived chart description. The sign and value must be understandable
  without relying on color.

## Tournament totals

- Do not display the Tournament totals heading, panel, table, or its metric
  rows.
- Do not leave an empty card or placeholder for the removed section.
- Keep other Overview sections and the completed-results summary unchanged.

## Shared behavior

- Both result visualizations respond to the existing Overview filters.
- Empty results, request errors, and navigation clear old trend values and
  descriptions.
- Keep the result charts readable on desktop and mobile without page-level
  horizontal overflow.
- Do not change the Overview API response or database schema.
