# Feature Specification: Team Goal Visualizations

**Feature Branch**: `011-team-goal-visualizations`

**Created**: 2026-11-29

**Status**: Draft

**Input**: User request to keep the Tournament totals table out of Overview, show goal distribution between countries with a Voronoi treemap, and show each country's goals by matchday in a streamgraph.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Compare goals between teams (Priority: P1)

A visitor views Overview and compares the goals scored by each country. The
Voronoi treemap gives each scoring country its own cell, sized according to
its share of goals, without combining countries into league-level regions.

**Why this priority**: The visitor wants to see which countries scored more
goals and how each team's share compares with the others.

**Independent Test**: Open Overview with completed matches that have known
scores. Verify each country with at least one goal has one labeled cell, its
displayed goal count is correct, and cell area reflects its share of total
goals. Verify the accessible data alternative includes every country that
appears in a selected fully scored match, including zero-goal countries, and
that no cell represents a league.

**Acceptance Scenarios**:

1. **Given** completed matches have known scores, **When** the visitor opens
   the team-goal distribution, **Then** each country with at least one goal
   appears as an individual cell whose area represents that country's share
   of goals.
2. **Given** a country appears in a selected completed match with both scores
   known but has no goals across those selected matches, **When** the visitor
   reviews the chart's accessible data alternative, **Then** that country is
   identified with a total of zero, without being assigned a misleading
   positive-area cell.
3. **Given** the visitor changes an Overview filter, **When** the chart
   refreshes, **Then** its country totals reflect only the completed matches
   with known scores selected by those filters.

---

### User Story 2 - Follow goals across matchdays (Priority: P1)

A visitor views a streamgraph that shows how each country's goals change
across the numbered matchdays of the tournament.

**Why this priority**: The visitor wants to compare scoring trends over time,
not only final totals.

**Independent Test**: Open Overview with completed, scored matches from
multiple numbered matchdays. Verify rounds appear in ascending order, each
country has its own colored layer, and each layer's value for a round equals
that country's goals scored in completed matches in that round.

**Acceptance Scenarios**:

1. **Given** scored completed matches exist for multiple numbered
   matchdays, **When** the visitor views the streamgraph, **Then** its
   horizontal axis shows those matchdays in ascending order and the vertical
   measure communicates goals scored through each layer's thickness. The
   chart explains that a layer's vertical position is not its individual
   goal count.
2. **Given** a country has goals in a matchday, **When** the visitor reads
   that country's layer, **Then** its value equals its home and away goals
   from completed matches in that matchday.
3. **Given** a completed match has an unknown matchday or an incomplete
   score, **When** the visitor views the streamgraph, **Then** that match is
   not assigned to a numbered round or counted as a known goal.
4. **Given** filters change or return no matches, **When** the charts
   refresh, **Then** the streamgraph reflects the selected data or its empty
   state, with no stale values.

---

### User Story 3 - Keep Overview free of Tournament totals (Priority: P1)

A visitor sees the requested goal visualizations without the Tournament
totals heading, panel, table, or metric rows.

**Why this priority**: The visitor explicitly asked to remove that table from
Overview.

**Independent Test**: Open Overview and verify there is no Tournament totals
heading, panel, table, or metric row, while both goal visualizations remain
available.

**Acceptance Scenarios**:

1. **Given** Overview has loaded, **When** the visitor inspects its content,
   **Then** no Tournament totals section or metrics table is present.
2. **Given** the Tournament totals section is absent, **When** the visitor
   views team goals, **Then** both the team distribution and matchday trend
   remain available.

### Edge Cases

- Countries that appear in a selected fully scored match but have zero goals
  have no positive-area treemap cell, but remain identifiable with a zero
  total in the chart's accessible data alternative.
- Goals from scored matches with an unknown matchday may contribute to the
  overall team totals, but are not assigned to a numbered streamgraph round.
- Incomplete scores are not treated as zero goals.
- If filters leave only one numbered matchday, the streamgraph shows that
  matchday only; it does not invent history.
- If filters leave no scored completed matches, both charts show an empty
  state and remove old values.
- A request failure clears stale chart values and reports the error.
- The charts remain understandable without relying on color alone and do
  not cause page-level horizontal overflow on narrow screens.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Overview MUST NOT display the Tournament totals heading, panel,
  table, or any of its metric rows.
- **FR-002**: The goal distribution MUST represent countries individually,
  not as league aggregates.
- **FR-003**: The Voronoi treemap MUST size each positive-goal country's cell
  according to its share of the known goals included by the active filters.
- **FR-004**: Each treemap cell MUST identify its country and goal count. The
  accessible data alternative MUST include every country that appears in at
  least one selected completed match with both scores known, including
  countries with zero goals.
- **FR-005**: Country goal totals MUST combine known goals scored at home and
  away in completed matches; upcoming matches and incomplete scores MUST NOT
  add goals.
- **FR-006**: The streamgraph MUST show one identifiable layer per country,
  with numbered matchdays on the horizontal axis and goals scored represented
  by layer thickness. It MUST explain that a layer's vertical position is
  offset and is not that country's individual goal count.
- **FR-007**: A country's value for a numbered matchday MUST equal its known
  goals in completed matches assigned to that matchday. Numbered matchdays
  MUST appear in ascending order; unknown matchdays MUST NOT be presented as
  numbered rounds.
- **FR-008**: Both visualizations MUST reflect the existing Overview filters
  and the completed-match data selected by those filters.
- **FR-009**: Empty and error states MUST clear prior values and descriptions;
  errors MUST remain visible to the visitor.
- **FR-010**: Country names, goal counts, and streamgraph layers MUST remain
  understandable without relying on color alone and on both desktop and
  mobile screen widths.

### Key Entities *(include if feature involves data)*

- **Country goal total**: The known goals a country scored at home and away
  in the selected completed matches.
- **Country matchday goals**: The known goals a country scored in completed
  matches assigned to one numbered matchday.
- **Overview filters**: The existing competition, group, matchday, and date
  selections that determine which completed matches contribute to both
  visualizations.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Every country with at least one selected known goal appears
  exactly once in the team-level treemap, and no league-level cell is shown.
- **SC-002**: The treemap's displayed country goal counts match the selected
  fully scored completed-match data, and every country in that match
  population, including zero-goal countries, is identified in its accessible
  data alternative.
- **SC-003**: For every displayed country and numbered matchday, the
  streamgraph value matches that country's known goals in selected completed
  matches for that round.
- **SC-004**: After a filter change, both visualizations show only values
  belonging to the selected completed matches; after an empty result or
  error, zero stale values remain.
- **SC-005**: Overview displays zero Tournament totals headings, panels,
  tables, or metric rows.
- **SC-006**: At desktop and mobile widths, the charts remain readable and
  the page has no horizontal overflow.

## Assumptions

- Goals are counted only from completed matches with both scores available;
  each country's goals include its home and away goals. The accessible
  country list includes teams that appear in at least one such selected
  match.
- The active Overview filters apply to both visualizations.
- A Voronoi cell cannot truthfully have positive area for a zero-goal team;
  zero-goal countries that appear in at least one selected fully scored match
  therefore appear in the accessible data alternative, not as distorted
  chart cells.
- Scored matches with unknown matchday contribute to overall country totals
  but are omitted from the chronological streamgraph.
- The Tournament totals table was removed in the preceding Overview change
  and must remain absent.
- Country is the team identity used in the existing tournament data; league
  membership is not a grouping level in either visualization.
