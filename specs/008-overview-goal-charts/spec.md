# Feature Specification: Overview Goal Distribution Charts

**Feature Branch**: `not-created`

**Created**: 2026-11-29

**Status**: Draft

**Input**: User description: "A gólok eloszlását csapatok között egy ilyen ábra segítségével jelenítse meg az Overview menüben, a Goals by matchday pedig legyen átalakítva erre."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Compare goals scored by team (Priority: P1)

A visitor opens Overview and uses a treemap-style chart to understand how
completed-match goals are distributed among participating teams. The chart
organizes teams by league and makes each team's goal total available without
relying on color or tile size alone.

**Why this priority**: A team-level distribution provides a quick view of which
teams account for the goals represented by the current Overview filters.

**Independent Test**: Apply no filters and then a league or matchday filter.
Independently sum each team's goals from eligible completed match records and
confirm that the treemap areas and accessible values reflect those totals.

**Acceptance Scenarios**:

1. **Given** completed matches with valid scores, **When** the visitor opens
   Overview, **Then** the goal distribution chart contains a team tile sized
   according to that team's goals scored in the eligible matches.
2. **Given** multiple leagues are represented, **When** the visitor reads the
   chart, **Then** teams are visually organized by league and each displayed
   team and value can be identified in text.
3. **Given** an Overview filter is applied, **When** the chart updates, **Then**
   each team's total uses only completed matches satisfying the same active
   filters.
4. **Given** a team has valid completed matches but scored no goals, **When**
   the chart is inspected, **Then** its zero total remains available in the
   accompanying data table even if it has no visible-area tile.

---

### User Story 2 - Compare home and away goals by matchday (Priority: P1)

A visitor reads the "Goals by matchday" chart as stacked columns, with each
matchday divided into goals scored by home teams and goals scored by away teams.

**Why this priority**: Separating home and away goals makes the existing
matchday trend easier to compare while preserving its overall goal totals.

**Independent Test**: For each displayed matchday, independently sum home and
away goals from eligible completed match records and compare both chart
segments and their combined total.

**Acceptance Scenarios**:

1. **Given** completed matches with valid scores, **When** the visitor opens
   Overview, **Then** each matchday is represented by one stacked column with
   separate home-goal and away-goal segments.
2. **Given** matchday, date, league, or group filters are applied, **When** the
   chart updates, **Then** both segments reflect only completed matches
   satisfying those filters.
3. **Given** completed matches have no known matchday, **When** their scores
   are otherwise valid, **Then** their home and away goals remain represented
   under an explicit unknown-matchday category.
4. **Given** the visitor uses the charts without relying on visual perception,
   **When** the visitor inspects their accessible data alternatives, **Then**
   every displayed team total and every matchday's home and away values are
   available as readable text.

---

### Edge Cases

- A completed match with either score missing is excluded from both goal charts
  and is identified as incomplete; a missing score is never treated as zero.
- A completed match with a valid 0–0 score contributes zero goals for both
  teams and both matchday segments.
- A team with zero goals remains represented as zero in the team chart's
  accessible values even though a treemap cannot allocate it visible area.
- A filter combination with no eligible scored matches displays a clear
  no-data state and does not leave values from a previous filter selection.
- A fully scored match with an unknown matchday is included in the explicit
  unknown-matchday category rather than being silently omitted.
- A team belongs to a league category based on its eligible match records;
  no league, team total, or score is inferred from missing data.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Overview MUST show a treemap-style chart that communicates
  goals scored by team from eligible completed matches.
- **FR-002**: Each team's tile area MUST be proportional to that team's goals
  scored within the active Overview filters; the chart MUST NOT use goals
  conceded, goal difference, or raw match count as the tile value.
- **FR-003**: The team chart MUST organize teams by league category when more
  than one league is represented. League identity MUST remain understandable
  without relying on color alone.
- **FR-004**: The team chart MUST retain an accessible readable data
  alternative listing every team appearing in at least one eligible match and
  its goal total, including teams with zero goals.
- **FR-005**: The "Goals by matchday" visualization MUST use stacked columns,
  with separate home-goal and away-goal segments for each matchday.
- **FR-006**: The matchday chart MUST identify the home and away series, the
  goal-count measure, and the matchday categories. It MUST consistently use
  blue for home goals and green for away goals, with labels that identify each
  series without relying on color alone.
- **FR-007**: Both goal charts MUST use the same active Overview league, group,
  matchday, and date filters and MUST include only completed matches.
- **FR-008**: A match MUST contribute goals only when both scores are known.
  Matches with incomplete scores MUST NOT be shown as zero-goal matches and
  MUST be disclosed as excluded incomplete data.
- **FR-009**: A valid completed match without a known matchday MUST have its
  home and away goals represented in an explicit unknown-matchday category
  and in the accessible data alternative.
- **FR-010**: A no-results filter selection MUST show a clear empty state for
  both charts and MUST NOT retain chart values from a prior selection.
- **FR-011**: The charts MUST preserve the existing Overview filters and
  unrelated Overview content and behavior.
- **FR-012**: The displayed team and matchday values MUST be inspectable in
  accessible text alternatives; color or tile size MUST NOT be the sole means
  of identifying a category or value.
- **FR-013**: Chart titles, legends, labels, and data-state messages MUST use
  English and MUST present archive-derived values rather than illustrative
  sample data.

### Key Entities *(include if feature involves data)*

- **Completed match**: A finished fixture with its home and away teams, scores,
  league, group, and matchday when available.
- **Team goal total**: The sum of one team's goals across eligible completed
  matches satisfying the active Overview filters.
- **Matchday goal split**: The home-team and away-team goal sums for eligible
  completed matches grouped by matchday, including an unknown category where
  needed.
- **Overview filter**: The selected league, group, matchday, or date range
  determining which completed matches contribute to the charts.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For every Overview filter selection, each team's displayed goal
  total equals an independent sum of that team's scores from eligible
  completed matches with both scores present.
- **SC-002**: For every displayed matchday, the home and away column segments
  each equal their independently calculated score totals, and their sum equals
  the eligible goals for that matchday.
- **SC-003**: 100% of teams and matchday values represented by the charts can
  also be inspected in readable data alternatives, including zero-goal teams
  and unknown matchdays.
- **SC-004**: Incomplete scores are never represented as measured zeroes, and
  users can identify when incomplete-score matches were excluded.
- **SC-005**: Applying or changing an Overview filter updates both goal charts
  to the same selection, with no stale values visible after a no-results
  selection.

## Assumptions

- The first reference image indicates a treemap-style presentation; it is a
  visual reference, not a request to reproduce its labels, subject matter, or
  sample values.
- The team distribution represents goals scored by each team, aggregated from
  match-level home and away scores, not goals conceded or goal difference.
- Teams are grouped by their league category in the eligible match data.
- Both charts use the existing Overview filters and the current archive's
  completed-match data; scheduled fixtures do not contribute.
- The second image defines a stacked home/away column presentation. Its sample
  values and non-English placeholder text are not tournament data.
- Goals remain raw counts. The charts do not normalize values by matches,
  minutes, or team size.
- Incomplete-score matches are omitted from both charts and clearly disclosed,
  consistent with the dashboard's distinction between missing data and zero.
- Existing Overview panels, filters, and other dashboard pages are outside this
  feature except where needed to keep the goal charts consistent with them.
