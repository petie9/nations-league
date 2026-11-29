# Feature Specification: Matchday Results Trends

**Feature Branch**: `not-created`

**Created**: 2026-11-29

**Status**: Draft

**Input**: User description: "Summarize matchday results in the chart, show how the number of wins changes from one matchday to the next, and remove the entire Tournament totals section."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read matchday win totals and changes (Priority: P1)

A visitor views completed match results in Overview and can compare the total
number of known wins across matchdays, including how that total changed from
the preceding matchday.

**Why this priority**: The visitor wants the results visualization to
summarize matchday outcomes and make changes in wins easy to see.

**Independent Test**: Open Overview with completed results for consecutive
matchdays. Verify each matchday's total wins equals home wins plus away wins,
and its displayed change equals that total minus the preceding numbered
matchday's total.

**Acceptance Scenarios**:

1. **Given** completed results exist for a numbered matchday, **When** the
   visitor views the results visualization, **Then** it shows that matchday's
   total known wins, calculated from home wins plus away wins.
2. **Given** consecutive numbered matchdays have result data, **When** the
   visitor compares them, **Then** the visualization shows the signed change
   in total wins from the preceding matchday.
3. **Given** the visitor changes an Overview filter, **When** the results
   update, **Then** the totals and changes reflect only the filtered matches.
4. **Given** a matchday has no preceding consecutive matchday with result
   data, **When** the visitor views its change, **Then** the chart does not
   invent a baseline or compare it with a non-consecutive matchday.

---

### User Story 2 - Remove Tournament totals (Priority: P1)

A visitor views Overview without the Tournament totals section or any of its
metric rows, while the completed-results visualization and its existing
summary remain available.

**Why this priority**: The visitor explicitly wants the entire Tournament
totals block removed from the Overview.

**Independent Test**: Open Overview and verify there is no Tournament totals
heading, panel, or metrics table, while the completed-results chart and its
summary remain.

**Acceptance Scenarios**:

1. **Given** Overview has loaded, **When** the visitor inspects its content,
   **Then** no Tournament totals heading, panel, or metrics table is present.
2. **Given** the totals section is absent, **When** the visitor views
   completed match results, **Then** the results chart and existing
   home-win/draw/away-win summary remain available.

## Edge Cases

- The first numbered matchday has no prior comparison; its change is shown as
  unavailable rather than zero.
- If the immediately preceding numbered matchday has no result data, do not
  compare against an older matchday.
- An unknown-matchday category may show its known win total, but it has no
  chronological change value.
- A change may be positive, negative, or zero; its sign and value remain
  understandable without relying on color.
- Unknown outcomes are not counted as wins.
- When filters yield no results or a request fails, no stale totals or change
  labels remain visible.
- The results visualization remains readable on narrow screens without
  page-level horizontal overflow.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The completed-results visualization MUST summarize each
  numbered matchday's total known wins as home wins plus away wins.
- **FR-002**: For a numbered matchday with result data in the immediately
  preceding numbered matchday, the visualization MUST show the signed change
  in total known wins: current total minus preceding total.
- **FR-003**: Positive, negative, and zero changes MUST be visibly
  distinguishable and include their numeric value.
- **FR-004**: The first numbered matchday, a matchday without data for its
  immediately preceding numbered matchday, and the unknown-matchday category
  MUST NOT be assigned an invented comparison value.
- **FR-005**: The visualization MUST retain the existing home-win, draw,
  away-win, and unknown-result information for completed matches.
- **FR-006**: Matchday totals and changes MUST update in response to the
  existing Overview filters and MUST be derived from the currently displayed
  completed-match data.
- **FR-007**: Overview MUST remove the entire Tournament totals section,
  including its heading, panel, table, and all metric rows.
- **FR-008**: Removing Tournament totals MUST NOT remove the completed-results
  visualization or its existing summary.
- **FR-009**: Empty and error states MUST clear prior result totals and
  changes; unknown outcomes MUST remain excluded from known win totals.
- **FR-010**: Result labels, values, and changes MUST remain understandable
  without relying on color alone and MUST remain readable on desktop and
  mobile screen widths.

### Key Entities

- **Matchday result summary**: Completed-match outcomes for one numbered or
  unknown matchday, including home wins, draws, away wins, and unknown
  outcomes.
- **Matchday win total**: The sum of known home and away wins for one
  numbered matchday.
- **Matchday win change**: The signed difference between a numbered
  matchday's win total and the immediately preceding numbered matchday's
  total, when both are available.
- **Shared Overview filter**: The existing league, group, matchday, and date
  selection applied to the completed-results visualization.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Every numbered matchday with completed-result data displays a
  win total equal to its home wins plus away wins.
- **SC-002**: For every consecutive pair of numbered matchdays with data, the
  displayed change equals the current total minus the preceding total,
  including correct positive, negative, or zero signs.
- **SC-003**: No change value is presented as zero when a comparison baseline
  is unavailable, including for the first or unknown matchday.
- **SC-004**: After Overview loads, zero Tournament totals headings, panels,
  metric tables, or metric rows are displayed.
- **SC-005**: The completed-results chart and existing summary remain visible
  after Tournament totals are removed.
- **SC-006**: Changing filters updates all displayed totals and changes with
  no stale values and no page-level horizontal overflow.

## Assumptions

- "Wins" means known home wins plus known away wins for the matchday; draws
  and unknown outcomes are not included in that total.
- "Change" means the current numbered matchday's total wins minus the total
  for the immediately preceding numbered matchday. If that preceding
  matchday has no result data, the change is unavailable instead of using an
  older matchday.
- The existing completed-results visualization may be revised or accompanied
  by a directly associated visualization; it must display matchday totals
  and changes clearly.
- The existing overall home-win/draw/away-win summary remains, since only the
  Tournament totals block was explicitly requested for removal.
- "Remove Tournament totals completely" applies to the Overview user
  interface. Existing backend response fields remain unchanged unless a
  later approved plan requires otherwise.
- Other Overview sections, including Goals by matchday, remain unchanged by
  this feature.
