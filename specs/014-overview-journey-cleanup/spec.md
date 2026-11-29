# Feature Specification: Overview and Journey Display Cleanup

**Feature Branch**: `014-overview-journey-cleanup`

**Created**: 2026-11-29

**Status**: Draft

**Input**: User description: "Remove the tournament filters from Goals by team because filtering is not needed there. In Venues > Journey details, remove match ID labels such as [match 2047979] and [match 2047953] from the table."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View goals by team without filters (Priority: P1)

A visitor views the Goals by team chart and sees the overall goal distribution without a tournament-filter panel or a need to choose filter values.

**Why this priority**: The visitor does not need to filter this chart, and removing these controls simplifies the overview.

**Independent Test**: Open Overview and verify the Goals by team chart appears without its Tournament filters controls and shows all teams' totals; verify other Overview content remains available.

**Acceptance Scenarios**:

1. **Given** Overview is open, **When** a visitor views Goals by team, **Then** no Tournament filters panel is shown for that chart.
2. **Given** the Goals by team chart is displayed, **When** the visitor views its data, **Then** it includes the overall goals by team rather than a user-filtered subset.
3. **Given** the tournament filters are used for other Overview content, **When** their results update, **Then** Goals by team remains available and continues to show the overall distribution.

---

### User Story 2 - Read journey details without match identifiers (Priority: P1)

A visitor reads the journey details table for a selected venue or team without seeing internal match ID labels appended to journey stops.

**Why this priority**: The identifiers add clutter without helping visitors understand the route or its distances.

**Independent Test**: Open a journey with multiple stops and verify that displayed stop names, dates, locations, and distance values remain intact while all bracketed match ID labels are absent from the table.

**Acceptance Scenarios**:

1. **Given** a journey details table contains one or more stops, **When** the visitor reads the table, **Then** no `[match <number>]` identifier is displayed.
2. **Given** match identifiers are removed, **When** the visitor reads the journey, **Then** stop dates, venue names, locations, route ordering, and available distances remain unchanged.

### Edge Cases

- When tournament filters are empty, invalid, or changed, Goals by team still shows the overall distribution and does not display a filter-specific error.
- When a team has no goals, its existing accessible or visible zero-goal treatment is preserved.
- When journey rows have missing or unknown match data, the existing journey details remain readable without showing a match identifier.
- When a journey has no measurable distance for a leg, its existing unavailable-distance explanation remains visible.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Overview MUST display the Goals by team chart without Tournament filters controls associated with that chart.
- **FR-002**: The Goals by team chart MUST show the overall team goal distribution and MUST NOT be narrowed by tournament filter selections.
- **FR-003**: Removing the Goals by team filter controls MUST NOT remove or alter tournament filters used by other Overview content.
- **FR-004**: Journey details tables MUST omit match ID labels in the form `[match <number>]` from displayed journey-stop text.
- **FR-005**: Removing match ID labels MUST preserve all other journey information, including stop order, dates, venue and location names, and available distance values.
- **FR-006**: Existing empty, zero-goal, unavailable-distance, and accessible details MUST remain understandable.

### Key Entities

- **Team goal total**: The overall number of goals attributed to a national team in the tournament.
- **Journey stop**: A dated appearance at a venue, with its location and the available distance to the next stop.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The Goals by team area displays no Tournament filters controls, and its displayed totals include all teams in the tournament data.
- **SC-002**: Changing filters for other Overview content does not change the Goals by team totals.
- **SC-003**: Zero of the journey detail table's displayed stop labels contain a bracketed match ID.
- **SC-004**: All journey details previously shown apart from match ID labels remain present and readable.

## Assumptions

- The Goals by team chart should show the overall tournament distribution; the existing filters remain in place for other Overview charts or content.
- Match identifiers are presentation-only for this request. They may remain in internal data and must not be removed from unrelated views or records.
- Only the Journey details table is in scope for match ID label removal; other match-history displays are unchanged.
