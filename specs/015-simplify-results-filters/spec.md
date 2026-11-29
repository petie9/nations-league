# Feature Specification: Simplified Results Filters and Charts

**Feature Branch**: `main` (existing branch; no branch created)

**Created**: 2026-11-29

**Status**: Draft

**Input**: User description: "a tournament filters tüntesd el innen. az nem kell. A Home and away results -on belül módosítsd a filtert: ligát ne kelljen kiválasztani, legyen elég a csoportot, mert a csoport nevében benne van a liga. dátumot ne kelljen kiválasztani. ## Completed match results by venue role belül a táblázatot olvaszd be valahogyan a diagramba."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View the tournament overview without tournament filters (Priority: P1)

A visitor opens the tournament overview and can explore its charts without the unnecessary Tournament filters section.

**Why this priority**: Removing the unwanted filter panel immediately simplifies the overview.

**Independent Test**: Open the overview and verify that the Tournament filters heading and its controls are absent while the overview charts show overall tournament data.

**Acceptance Scenarios**:

1. **Given** the overview is open, **When** the visitor scans the page, **Then** the Tournament filters heading and its associated controls are absent.
2. **Given** tournament filters have been removed, **When** the visitor views the overview charts and summary, **Then** they use the overall tournament data and remain available without selecting filters.
3. **Given** the Home and away results section is embedded in the overview, **When** the visitor changes its team-result filters, **Then** the overview charts and summary remain unchanged.

---

### User Story 2 - Filter home and away results by group (Priority: P1)

A visitor chooses a national team and, if desired, a group to view its home and away results without selecting a league or dates.

**Why this priority**: The group name already identifies its league, so separate league and date selections add unnecessary work.

**Independent Test**: Select a team and a group, apply the filter, and compare the home and away results with that team's completed matches in the selected group; confirm there are no league or date controls.

**Acceptance Scenarios**:

1. **Given** the Home and away results section is open, **When** the visitor views its filters, **Then** group and the existing matchday filter are available, but league, from-date and to-date controls are absent.
2. **Given** a group is selected without a league or date, **When** the visitor applies the filters, **Then** the results include only the selected team's completed matches in that group across all dates, subject to any selected matchday.
3. **Given** the group is left at All groups, **When** filters are applied, **Then** results cover all groups across all dates, subject to any selected matchday. Clearing filters also removes the matchday restriction.
4. **Given** a visitor changes the selected team, **When** its results load, **Then** the currently applied group and matchday selections continue to determine the results.

---

### User Story 3 - Read result counts within the venue-role charts (Priority: P1)

A visitor compares home and away completed results directly in each chart and its immediately associated labels or key, without consulting a separate results table.

**Why this priority**: Placing counts with their charts removes duplicated presentation and makes the comparison easier to read.

**Independent Test**: Select a team with home and away results and compare each chart's displayed total and category counts with the underlying results; verify the separate results table is absent and all values are accessible.

**Acceptance Scenarios**:

1. **Given** a role has completed matches, **When** its chart is displayed, **Then** the chart or its immediate key identifies the role and shows the completed-match total and exact win, draw, loss, and unknown counts.
2. **Given** a result category has zero matches, **When** the visitor reads the chart or its immediate key, **Then** the zero count is explicit.
3. **Given** the venue-role results are displayed, **When** the visitor inspects the section, **Then** the separate Home and away completed match results table is absent and the counts do not depend on color alone.
4. **Given** a visitor uses assistive technology or a keyboard, **When** they inspect the venue-role results, **Then** the role, total, and exact counts are available without needing the removed table.

### Edge Cases

- When a team has no completed matches for a role in the selected scope, show a clear role-specific empty state and zero counts without a misleading chart.
- When a role has completed matches but none have classifiable outcomes, identify the unavailable classifications and report the total and unknown count without suggesting that no matches occurred.
- When some outcomes are unknown, include them in the role's displayed count and ensure category counts sum to the completed-match total.
- When a selected group or matchday has no matching completed matches, show the current empty state rather than stale results from the previous selection.
- When loading fails, show an understandable error and do not leave previous results presented as current.
- On narrow screens, chart information and filters remain readable and usable without page-level horizontal overflow.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The overview MUST omit the Tournament filters heading, form, and associated controls.
- **FR-002**: The overview's existing charts and summary MUST display overall tournament data without requiring filter selection; filtering the separate Home and away results section MUST NOT alter them.
- **FR-003**: Home and away results MUST retain national-team selection and provide a group filter whose options identify their leagues through the group names.
- **FR-004**: Home and away results MUST NOT show or require a league selection or from-date and to-date selections.
- **FR-005**: Applying a group filter MUST limit results to the selected team's completed matches in that group across all dates, further limited by matchday when selected.
- **FR-006**: The existing optional matchday filter and apply/clear actions MUST remain available; clearing filters MUST restore all groups, matchdays, and dates.
- **FR-007**: A team change MUST retain the currently applied group and matchday filters.
- **FR-008**: The separate Home and away completed match results table MUST be removed. Each venue-role chart or its immediately associated labels or key MUST show its role, completed-match total, and exact counts for wins, draws, losses, and unknown results, including zero counts.
- **FR-009**: Counts MUST agree with the selected team's completed matches in the current scope; the four category counts MUST add up to the completed-match total for each role.
- **FR-010**: Role and result values MUST be understandable without relying on color alone and available to keyboard and assistive-technology users without the removed table.
- **FR-011**: Empty and unclassifiable-result states MUST distinguish no completed matches from completed matches with unknown results, and MUST communicate the applicable totals and counts.
- **FR-012**: Filter changes, empty results, and errors MUST NOT leave stale results presented as current. Errors MUST be communicated to the visitor.
- **FR-013**: Existing unrelated content and filtering elsewhere MUST remain available; the affected views MUST remain usable on desktop and narrow screens without page-level horizontal overflow.

### Key Entities *(include if feature involves data)*

- **Tournament group**: A named group that identifies its league and contains the relevant matches.
- **Completed match**: A finished match associated with a team, group, matchday, date, and home or away role; its outcome can be win, draw, loss, or unknown for the selected team.
- **Venue-role results**: The total completed matches and outcome counts for one team in either the home or away role under the applied filters.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The overview shows zero Tournament filters headings or associated controls, and all its existing charts and summary use overall tournament data.
- **SC-002**: A visitor can filter a selected team's results by group with one group selection and one apply action, without selecting a league or any date.
- **SC-003**: For every tested team, group, and matchday combination, both role totals and all four outcome counts exactly match the eligible completed matches.
- **SC-004**: Both role displays communicate all five values, including zeros, without a separate results table or reliance on color alone; the same values are available to keyboard and assistive-technology users.
- **SC-005**: In a usability check, at least 90% of participants can find a selected team's home and away win counts for a chosen group on their first attempt.
- **SC-006**: At desktop and narrow mobile widths, all affected controls and result values remain usable with no horizontal page overflow.

## Assumptions

- The Tournament filters section refers to the overview-wide filter panel, not the separate Team result filters in Home and away results. Removing it intentionally makes the overview charts and summary unfiltered.
- Group names uniquely identify the relevant league and group in the available tournament data; All groups remains the default.
- Matchday filtering is retained because its removal was not requested. No date restriction is applied in Home and away results.
- Integrating the table into the charts means presenting the same exact information on each chart or its immediate key, rather than introducing a replacement standalone table.
- Existing tournament and completed-match data remain the source of the displayed totals; data modification and filters in unrelated views are out of scope.
