# Feature Specification: Overview Chart Cleanup

**Feature Branch**: `not-created`

**Created**: 2026-11-29

**Status**: Draft

**Input**: User description: "Remove the Goals by team list, chart, and its selector; show home and away goal values inside the Goals by matchday columns instead of a separate table; remove the completed-results data table; keep Tournament totals."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Remove the team-goal panel (Priority: P1)

A visitor opens Overview and sees the matchday and results views without the
separate team-goal list or visualization. The team-goal-specific selector, if
present, is also absent, while shared Overview filters remain available for
the other charts.

**Why this priority**: The visitor wants the team-goal information and its
associated controls removed from the Overview rather than shown as a separate
section.

**Independent Test**: Open Overview and verify that no Goals by team heading,
team-goal chart, team-goal values list, or team-goal-specific selector is
present, while the shared Overview filters still work.

**Acceptance Scenarios**:

1. **Given** Overview has loaded, **When** the visitor views its content,
   **Then** the Goals by team chart and its team totals are not displayed.
2. **Given** Overview has loaded, **When** the visitor inspects its controls,
   **Then** no team-goal-specific selector is displayed and the shared filters
   for the remaining Overview content remain available.

---

### User Story 2 - Read goal splits on the matchday chart (Priority: P1)

A visitor reads home and away goal counts directly inside their respective
segments of each stacked Goals by matchday column, without a separate
matchday-values table.

**Why this priority**: Showing the values on the chart makes the requested
home/away comparison immediately readable while removing a duplicate table.

**Independent Test**: Compare each visible column's in-chart home and away
labels with the filtered completed-match score totals; verify that no separate
Goals by matchday table appears.

**Acceptance Scenarios**:

1. **Given** eligible completed matches exist, **When** the visitor views
   Goals by matchday, **Then** each stacked column shows its home and away
   goal counts inside the corresponding segments.
2. **Given** the visitor changes an Overview filter, **When** the chart
   refreshes, **Then** the in-chart values reflect only matches matching the
   active filters.
3. **Given** the visitor views the chart, **When** they use its legend and
   accessible description, **Then** they can distinguish home from away goals
   and access the displayed values without a separate visible table.

---

### User Story 3 - Remove the results data table (Priority: P2)

A visitor uses the completed-match results chart without the separate table
that repeats its matchday categories and home-win, draw, and away-win counts.
The results chart and Tournament totals remain visible.

**Why this priority**: Removing duplicate result rows reduces Overview
clutter while preserving the chart and the requested tournament summary.

**Independent Test**: Open Overview, verify that the completed-results chart
and Tournament totals table remain, and verify that the Category/Home
wins/Draws/Away wins table is absent.

**Acceptance Scenarios**:

1. **Given** completed results exist, **When** the visitor views the results
   section, **Then** the results chart remains and its repeated data table is
   not displayed.
2. **Given** the visitor views Tournament totals, **When** the summary is
   loaded, **Then** the existing tournament metrics table remains available.

## Edge Cases

- When a displayed home or away value is zero, the chart still identifies that
  value and its series; zero is not omitted or represented as unavailable.
- When a match has an incomplete score, it remains excluded from goal totals
  and the existing incomplete-score disclosure remains visible.
- When the unknown-matchday category has eligible scores, its column and
  in-chart values remain available.
- When filters yield no eligible scores or results, the existing empty states
  remain clear and no previous chart or labels remain visible.
- At narrow viewport widths, in-chart values remain legible without creating
  page-level horizontal overflow.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Overview MUST omit the Goals by team chart and its team-goal
  values list.
- **FR-002**: Overview MUST omit any selector dedicated to the removed
  team-goal section while retaining shared Overview filters used by the
  remaining content.
- **FR-003**: Goals by matchday MUST continue to show stacked home and away
  goal columns.
- **FR-004**: Each displayed matchday column MUST show its actual home-goal
  and away-goal values inside the corresponding chart segments. Values MUST
  be derived from the active filtered data, not fixed examples.
- **FR-005**: Overview MUST NOT display a separate data table for Goals by
  matchday.
- **FR-006**: Overview MUST NOT display the completed-results data table that
  lists Category, Home wins, Draws, and Away wins.
- **FR-007**: Removing the two chart data tables MUST NOT remove the
  completed-results chart, its existing summary, or the Tournament totals
  table.
- **FR-008**: The remaining charts MUST continue to respond to the existing
  Overview filters and MUST clear stale values when filters change, when
  results are empty, or when an error occurs.
- **FR-009**: Chart titles, legends, in-chart values, empty states, and
  incomplete-score notices MUST remain understandable without relying on color
  alone.
- **FR-010**: The remaining Overview content MUST remain readable on desktop
  and mobile screen widths.

### Key Entities *(include if feature involves data)*

- **Matchday goal split**: Home and away goal totals for completed matches
  with both scores known, grouped by matchday or unknown matchday.
- **Completed-results chart**: The existing matchday distribution of home
  wins, draws, away wins, and any unknown results.
- **Tournament totals**: The existing aggregate metrics table for completed
  matches, upcoming fixtures, goals, average goals, and attendance.
- **Shared Overview filter**: The league, group, matchday, and date selection
  applied to the remaining Overview charts.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After Overview loads, zero team-goal charts, team-goal tables,
  or team-goal-specific selectors are displayed.
- **SC-002**: Every displayed matchday column presents both filtered home and
  away values within the chart, and no separate matchday-goals table is
  displayed.
- **SC-003**: The completed-results chart remains visible while zero
  completed-results data tables are displayed.
- **SC-004**: The Tournament totals table continues to show all existing
  metrics with their current filtered or unfiltered values.
- **SC-005**: Changing filters updates the remaining chart values without
  leaving stale labels or producing page-level horizontal overflow.

## Assumptions

- "These" refers to the entire pasted Goals by team section, not only League D
  entries. The whole Goals by team visualization and values list are to be
  removed.
- "Selector" refers only to a team-goal-specific control; shared Overview
  filters are retained because they also control the remaining charts.
- The table explicitly identified by Category/Home wins/Draws/Away wins is
  the completed-results table to remove; the results chart itself remains.
- The Tournament totals table is shown as context and is not requested for
  removal.
- The example goal counts describe current archive-derived values; they are
  not fixed labels and must not be hard-coded.
- Accessibility is maintained through chart titles, legends, in-chart labels,
  and accessible descriptions rather than the two removed visible tables.
