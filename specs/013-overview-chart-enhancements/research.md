# Research: Overview Chart Enhancements

## Existing Project Findings

- The application already uses Vite and vanilla JavaScript in the frontend, Express and better-sqlite3 in the backend, Chart.js for charts, and SVG with `d3-voronoi-map` for the team-goal chart.
- `/api/v1/overview` already accepts league, group, matchday, and date filters. `getOverview` uses the shared match-filter builder and already separates completed matches from upcoming fixtures.
- `matches.kickoff_date` is stored as a non-null date string. Scores are nullable, and `status` distinguishes `FINISHED` from `UPCOMING`.
- The existing Overview response contains matchday aggregates, team-goal totals, and team goals by matchday, but no daily totals or explicit calendar range.
- The team-comparison model already derives unknown results from matches played minus wins, draws, and losses. Its view currently renders a separate results table next to two doughnut charts.
- The Voronoi renderer currently suppresses labels below 1.2% of the full chart area and places other labels at the average of polygon vertices.
- Existing unit and Playwright tests cover Overview data, chart rendering, filtering, mobile overflow, and loading/error behavior. These are the appropriate extension points.

## Decisions

### Daily data source and calendar range

- **Decision**: Add daily totals and range metadata to the existing filtered Overview response. Aggregate `home_score + away_score` by `kickoff_date` only for `FINISHED` matches with both scores present. Sort returned totals by date. Let the frontend insert zero-goal dates between the range boundaries.
- **Rationale**: This preserves the existing filter and request lifecycle, avoids loading every match into the browser, and leaves incomplete or upcoming scores out of goal totals. Match rows already contain the required data, so no migration is needed.
- **Alternatives considered**: Fetch all matches and aggregate in the browser (unnecessary payload and duplicated business logic); add a dedicated calendar endpoint (duplicates Overview filters and lifecycle); persist daily totals (unnecessary derived data).
- **Range rule**: With no date bounds, use the earliest and latest dated match in the archive. Apply `dateFrom` and `dateTo` as bounds, clamped to the archive. Other Overview filters affect totals but not the tournament-wide default range. A range with no eligible dated score totals renders the specified empty state.

### Calendar rendering and accessibility

- **Decision**: Use a seven-column semantic HTML/CSS calendar with one date cell per day and a visible ordered color legend. Expose the exact date and total on pointer hover and keyboard focus; use a clear focus indicator and a touch-usable cell interaction. Keep zero counts explicit and do not rely on color alone.
- **Rationale**: The repository does not include a calendar-heatmap library, and its existing HTML/CSS/JavaScript is sufficient. Native controls avoid the complexity of implementing a custom ARIA grid while supporting keyboard operation.
- **Alternatives considered**: Add a charting package or plugin (new dependency for a small visualization); draw every date as an SVG or canvas mark (less straightforward focus and assistive-technology support); implement a full ARIA grid with managed arrow-key focus (more behavior than needed for a compact date range).
- **Authoritative guidance**: WCAG 2.2 requires that color not be the only visual means of conveying information, that meaningful non-text visuals and focus indicators have adequate contrast, and that hover/focus content meet the applicable dismissal/hover/persistence criteria. MDN documents CSS Grid auto-placement and repeated tracks for responsive seven-column layouts. Sources: [WCAG Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), [WCAG Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [WCAG Content on Hover or Focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html), [MDN Grid auto-placement](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Auto-placement), and [MDN `repeat()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/repeat).

### Result counts on doughnut charts

- **Decision**: Retain the existing two doughnut charts and put the completed total and all four result-category counts in their visible chart labels or immediate chart key. Always include Unknown, even when its value is zero. Remove the standalone results table.
- **Rationale**: The API/model already supplies the result counts, and the requirement explicitly requires zeros and totals after the table is removed. Keeping the counts adjacent to each chart avoids another data table while preserving the chart comparison.
- **Alternatives considered**: Keep a redesigned table (contradicts the requested removal); show only nonzero doughnut slices (hides zero values); add a new chart plugin (unnecessary for visible counts).

### Voronoi labels

- **Decision**: Replace the fixed 1.2%-of-chart-area cutoff with a cell-specific text-fit check and render a code-plus-goals label only when the text bounds fit inside that cell.
- **Rationale**: A global area threshold ignores each polygon’s shape and can suppress labels that fit or draw labels that do not. Checking the actual text bounds inside the polygon directly addresses legibility and containment.
- **Alternatives considered**: Lower the area threshold alone (may cause clipped or overlapping labels); abbreviate the team code further (loses the existing identifier); add a separate legend/table (outside the requested visual behavior).

## No Additional Dependencies or Database Changes

The existing SVG, CSS Grid, Chart.js, and SQLite query capabilities cover this work. No package, migration, or new API endpoint is required.
