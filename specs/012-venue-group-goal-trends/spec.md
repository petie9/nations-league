# Feature Specification: Venue Group Goal Trends

**Feature Branch**: `012-venue-group-goal-trends`

**Created**: 2026-11-29

**Status**: Draft

**Input**: User request to remove the listed goal tables from Overview and move the matchday goal trend to Venues, scoped to the group of the selected country.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View goal trends for a selected country's group (Priority: P1)

A visitor selects a country in Venues and sees a matchday goal trend for that country's group, rather than a combined trend for the whole tournament.

**Why this priority**: The visitor wants to compare scoring over time among teams that share the selected country's group.

**Independent Test**: Select countries belonging to different groups. For each selection, verify that the displayed group is correct, the chart contains only that group's teams, and each team's values match its completed-match goals by numbered matchday.

**Acceptance Scenarios**:

1. **Given** a country with a known group is selected in Venues, **When** its goal trend is displayed, **Then** the chart identifies that group and includes the teams in that group only.
2. **Given** the visitor selects a country from a different group, **When** the selection changes, **Then** the group label, teams, and values update to that country's group and no prior group's values remain.
3. **Given** no country is selected or the selected country has no known group, **When** the visitor views the goal-trend area, **Then** a clear selection or unavailable message is shown instead of tournament-wide data.
4. **Given** eligible matches span multiple numbered matchdays, **When** the visitor reads the chart, **Then** matchdays appear in ascending order and each team's layer thickness represents its goals for that matchday.

### User Story 2 - Remove the goal tables and matchday chart from Overview (Priority: P1)

A visitor uses Overview without the Country/Goals table, the Country/Matchday table, or the Goals across matchdays chart. The existing team-goal distribution chart remains available without its Country/Goals table.

**Why this priority**: The visitor asked to remove both detailed tables and to relocate the matchday trend to the country-specific Venues context.

**Independent Test**: Open Overview and verify that neither listed table nor the Goals across matchdays chart is present, while the team-goal distribution chart and unrelated Overview content remain available.

**Acceptance Scenarios**:

1. **Given** Overview has loaded, **When** the visitor inspects the team-goal distribution, **Then** the chart remains and the Country/Goals table is absent.
2. **Given** Overview has loaded, **When** the visitor inspects its matchday content, **Then** the Goals across matchdays chart and Country/Matchday table are absent.
3. **Given** the visitor opens the Venues page and selects a country, **When** the group goal trend is displayed there, **Then** it is not also displayed in Overview.
4. **Given** the goal tables are removed, **When** the visitor uses unrelated Overview charts and filters, **Then** their existing behavior is unchanged.

### Edge Cases

- When a selected country has no resolvable group, the chart area explains why it cannot show a group trend; it must not fall back to all countries.
- When a group has no completed matches with both scores known, the chart shows an empty state and no prior group's values.
- A team with no goals in a numbered matchday has a value of zero for that matchday.
- Matches with unknown matchdays are not assigned to a numbered chart position. If eligible goals are excluded for this reason, the visitor receives a concise notice rather than a replacement data table.
- Matches with incomplete scores do not contribute goals.
- Changing the selected country while a chart is loading, or receiving an error, must not leave the previous group's chart presented as current.
- The group trend remains readable on narrow screens without causing page-level horizontal overflow.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Overview MUST NOT display the Country/Goals data table or the Country/Matchday data table described in the request.
- **FR-002**: Overview MUST retain the team-goal distribution chart and identify its countries and goal totals through the chart itself, but MUST NOT display the Goals across matchdays chart.
- **FR-003**: Venues MUST provide the Goals across matchdays trend for the group belonging to the country selected in its existing country selector.
- **FR-004**: The trend MUST identify the selected country's group and MUST include only teams belonging to that group; it MUST NOT combine every tournament group.
- **FR-005**: The trend MUST show numbered matchdays in ascending order and one identifiable layer per team in the selected group.
- **FR-006**: Each team's layer thickness for a numbered matchday MUST represent that team's goals in completed matches assigned to that matchday. Exact team and matchday values MUST be available by pointing to or keyboard-focusing the layer.
- **FR-007**: A completed match contributes goals only when both scores are known. Incomplete scores MUST NOT be treated as zero goals.
- **FR-008**: Matches with unknown matchdays MUST NOT be placed in a numbered trend position. When their eligible goals are excluded, the visitor MUST receive a concise notice without a Country/Matchday table.
- **FR-009**: Changing the selected country MUST update the group trend to the new country's group and clear all values from the previous selection.
- **FR-010**: Empty and error states MUST clear prior group-chart values; errors MUST remain visible to the visitor.
- **FR-011**: Team names and goal values MUST remain understandable without relying on color alone, and no Country/Goals or Country/Matchday data table may be used as the alternative.
- **FR-012**: Removing or relocating the requested content MUST NOT change unrelated Overview filters, charts, or Venues map and journey behavior.

### Key Entities *(include if feature involves data)*

- **Selected country**: The country chosen in Venues whose group determines the displayed team set.
- **Competition group**: The named group, such as A1 or B2, and its participating teams.
- **Team matchday goals**: A team's goals in completed matches with known scores, grouped by numbered matchday.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Overview displays zero Country/Goals tables, zero Country/Matchday tables, and zero Goals across matchdays charts.
- **SC-002**: For every tested country selection, 100% of displayed group labels and team layers correspond to that country's group, with no teams from another group.
- **SC-003**: For every displayed team and numbered matchday, the chart's goal value matches the team's independently summed goals from eligible completed matches.
- **SC-004**: After a country selection changes, the new group's chart appears within 2 seconds and zero layers or values from the previous selection remain.
- **SC-005**: After empty results or a chart error, zero values from the prior group remain visible and any error is communicated to the visitor.
- **SC-006**: At desktop and mobile widths, the charts remain readable and the page has no horizontal overflow.

## Assumptions

- The existing country selector in Venues supplies the selected country; no separate group selector is added.
- The selected country's group trend includes every team in that group, not only the selected country.
- When the group identifier could be ambiguous, the display identifies both the competition and group (for example, League A and A1).
- The Venues group trend uses the selected group's completed tournament matches and does not inherit filters that are specific to Overview.
- The team-goal distribution remains in Overview; only its detailed Country/Goals table is removed.
- The matchday chart moves to Venues and its Country/Matchday table is removed rather than moved.
- Unknown-matchday and incomplete-score handling follows the existing rule that only fully scored completed matches contribute to numbered matchday values.
