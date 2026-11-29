# Feature Specification: Overview Chart Enhancements

**Feature Branch**: `013-overview-chart-enhancements`

**Created**: 2026-11-29

**Status**: Draft

**Input**: Improve the Overview team-goal chart so more country identifiers are visible without forcing labels into tiny cells; remove the “Home and away completed match results” table and show its counts on the related circular charts; add an Overview calendar heatmap that colors each day by the combined goals scored by all teams.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read more country identifiers in the team-goal chart (Priority: P1)

A visitor views the team-goal distribution in Overview and can identify more countries directly from their chart cells, while very small cells remain uncluttered when a label would not fit legibly.

**Why this priority**: Country identifiers make the goal distribution easier to scan without requiring a separate data table.

**Independent Test**: Render the same data at the same viewport before and after the change. Verify that more cells display their country identifier, displayed labels remain legible and within their cells, and every cell still exposes the country and goal total through its accessible details.

**Acceptance Scenarios**:

1. **Given** the team-goal chart is displayed, **When** a country cell has enough room for a readable identifier, **Then** its country identifier and goal count are shown inside the cell.
2. **Given** a country cell is too small for a readable label, **When** the chart is displayed, **Then** the label may be omitted without overlapping other labels, and the country and goal count remain available from the cell's accessible details.
3. **Given** the chart is resized, **When** cell sizes change, **Then** labels are recalculated so identifiers are shown wherever they remain legible.

---

### User Story 2 - Read home and away result counts on their charts (Priority: P1)

A visitor compares a team's completed home and away results using the two circular charts and can read the totals without a separate results table.

**Why this priority**: The duplicate table takes space and requires visitors to match values in a table to the related charts.

**Independent Test**: Select a team with home and away results. Verify that the “Home and away completed match results” table is absent, each chart shows its completed-match total and wins, draws, losses, and unknown-result counts, and those values match the underlying results.

**Acceptance Scenarios**:

1. **Given** a team has completed home or away matches, **When** its result charts are shown, **Then** each chart displays its completed-match total and the count for every result category.
2. **Given** a result category has a count of zero, **When** a visitor reads the chart or its immediate key, **Then** the zero remains explicit and is not inferred from the absence of a colored segment.
3. **Given** the home and away result charts are shown, **When** the visitor inspects the comparison view, **Then** the “Home and away completed match results” table is not displayed.

---

### User Story 3 - Explore daily goals in a calendar heatmap (Priority: P1)

A visitor scans a calendar in Overview to see how many goals all teams scored together on each day, with color indicating the daily total.

**Why this priority**: A calendar view makes changes in scoring activity over the tournament dates easy to spot.

**Independent Test**: Compare each calendar day's displayed total with the sum of both teams' goals in all eligible matches on that date. Verify days without eligible goals have a zero value, all teams contribute to one combined total, and the displayed dates and values remain understandable without color alone.

**Acceptance Scenarios**:

1. **Given** the Overview calendar heatmap is displayed, **When** a visitor scans its date range, **Then** every calendar day has one cell and each cell's color represents the combined goals for that day.
2. **Given** multiple teams play on the same day, **When** that day's cell is displayed, **Then** its value is the sum of goals from all eligible matches on that date, not separate team values.
3. **Given** a day has no eligible completed-match goals, **When** the visitor views that day, **Then** its cell represents zero goals.
4. **Given** a visitor points to or keyboard-focuses a day, **When** its details are read, **Then** the exact date and goal total are available.
5. **Given** Overview filters change, **When** the calendar updates, **Then** it reflects the filtered matches and does not retain values from the previous filter selection.
6. **Given** a date contains both fully scored completed matches and upcoming or incomplete-score matches, **When** its total is displayed, **Then** only the fully scored completed matches contribute goals.
7. **Given** a visitor changes Overview filters or views the page on a narrow screen, **When** the heatmap updates, **Then** unrelated Overview content remains available and the page has no horizontal overflow.

### Edge Cases

- When a team-goal cell is too small for a readable identifier, omit its visible label but keep the team's identity and goal total accessible.
- When a home or away result category has no matches, display its zero count; do not imply zero from the absence of a segment.
- When a day has matches but no completed match with both scores known, its goal total is zero.
- When a date range contains days without matches, retain a zero-goal cell for each day in the range.
- When no eligible dated matches exist, show a clear empty state rather than a misleading calendar.
- When a date filter or another Overview filter changes, update the calendar and clear stale day totals.
- Keep both charts usable on narrow screens without page-level horizontal overflow.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Overview team-goal distribution MUST display country identifiers in more cells than the current chart at the same data and viewport, whenever the identifiers fit legibly.
- **FR-002**: A team-goal cell whose identifier cannot fit legibly MAY omit its visible label, but MUST retain the country identity and goal total in accessible cell details. Labels MUST NOT overlap or extend outside their cells.
- **FR-003**: The “Home and away completed match results” table MUST be removed from the team comparison view.
- **FR-004**: The home and away result charts MUST each show the corresponding completed-match total and counts for wins, draws, losses, and unknown results.
- **FR-005**: Zero result counts MUST remain explicit in the chart or its immediate key; users MUST NOT need the removed table to understand the values.
- **FR-006**: Overview MUST display a calendar heatmap with one cell for every day in its visible date range.
- **FR-007**: A calendar day's value MUST equal the sum of goals scored by all teams in eligible completed matches on that date. The display MUST aggregate teams together rather than split them into separate series.
- **FR-008**: Only completed matches with both scores known MUST contribute goals. Upcoming matches and matches with incomplete scores MUST NOT add goals to a day total.
- **FR-009**: Days without eligible goal totals MUST have a value of zero, and the heatmap MUST include a visible explanation of how color corresponds to goal totals.
- **FR-010**: The exact date and goal total for a calendar cell MUST be available through pointer and keyboard interaction, without relying on color alone.
- **FR-011**: The calendar heatmap MUST update with the active Overview filters and MUST clear stale values after filter changes, empty results, and errors.
- **FR-012**: The chart changes MUST preserve unrelated Overview and team-comparison content and MUST remain usable on desktop and mobile without page-level horizontal overflow.

### Key Entities *(include if feature involves data)*

- **Team-goal cell**: A country/team's cell in the proportional goal distribution, identified by its country identifier and goal total.
- **Home/away result totals**: Completed-match total and counts for wins, draws, losses, and unknown results, separated by home and away role.
- **Calendar day total**: A calendar date and the combined goals from eligible completed matches on that date, across all teams in the active Overview scope.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At the same desktop viewport and with the same data, the team-goal chart displays identifiers for more cells than the current chart; no visible identifier overlaps another or extends outside its cell.
- **SC-002**: The team-comparison view contains zero “Home and away completed match results” tables, and both result charts communicate all five requested values for their respective home/away roles, including zeros.
- **SC-003**: For every displayed calendar date, the heatmap total exactly matches an independent sum of goals from eligible completed matches on that date across all teams in the active filter scope.
- **SC-004**: Every date in the visible calendar range has exactly one cell, including dates with no eligible goals.
- **SC-005**: After a visitor changes Overview filters, the calendar reflects the new result set within two seconds and displays no values from the prior selection.
- **SC-006**: On desktop and mobile widths, chart labels and calendar details remain readable without horizontal page overflow.

## Assumptions

- “Country identifier” means the existing short country/team identifier used by the team-goal chart.
- The smallest Voronoi cells may remain without visible identifiers when text would not be legible; their accessible details still identify the country and goal total.
- Nonzero result counts are shown with their chart segments where readable; the charts' own labels or immediate keys also show zero counts and the completed-match total. No replacement results table is added.
- The calendar combines goals across all teams in the match set selected by the existing Overview filters; it does not offer a team-by-team breakdown.
- Without a date filter, the calendar spans the first through last match date in the tournament archive. Active Overview date filters define or narrow the visible date range.
- Only completed matches with both scores present contribute goals; scheduled, incomplete-score, or undated matches do not contribute a dated goal total.
- Existing Overview filters continue to apply to the calendar, and no new date or team selector is introduced.
