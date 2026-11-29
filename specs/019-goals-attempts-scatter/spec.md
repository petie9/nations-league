# Feature Specification: Goals and Attempts Scatter Plot

**Feature Branch**: `palinew` (existing branch)

**Created**: 2026-11-29

**Status**: Draft

**Input**: Add a scatter plot showing the relationship between attempts and goals. Remove the group and matchday filters from Team result filters in Venues; show all matchdays by default.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Compare team goals and attempts (Priority: P1)

A visitor opens the tournament overview and examines how each national team's total attempts relate to its total goals, without selecting a country first.

**Why this priority**: The scatter plot adds the requested view of the relationship across teams and enables comparisons at a glance.

**Independent Test**: Open the overview and compare several team points and their details against the corresponding team statistics, including teams sharing the same coordinates.

**Acceptance Scenarios**:

1. **Given** team statistics are available, **When** the visitor opens the overview, **Then** a scatter plot displays attempts on the horizontal axis and goals on the vertical axis for every team with both values available.
2. **Given** the visitor inspects a plotted team, **When** they use a pointer, touch or keyboard, **Then** they can identify the team and its exact attempts and goals without relying on color alone.
3. **Given** multiple teams have the same attempts and goals, **When** the visitor inspects that position, **Then** every team and its exact values remain individually discoverable without changing the displayed numeric coordinates.
4. **Given** a statistic is missing or invalid, **When** the plot is shown, **Then** that team is excluded rather than placed at zero, and the number of excluded teams is disclosed.
5. **Given** no eligible teams exist or statistics cannot be loaded, **When** the plot would otherwise be displayed, **Then** an appropriate empty or error message is shown without stale points.
6. **Given** the visitor uses assistive technology or a 390-pixel mobile screen, **When** they inspect the plot, **Then** team names and values are accessible, readable, and available without page-level horizontal overflow.

---

### User Story 2 - See all home and away results without filters (Priority: P1)

A visitor selects a country in Venues and immediately sees its home and away completed-match results across all groups and matchdays, without choosing result filters.

**Why this priority**: The requested simplification removes controls that the visitor considers unnecessary and makes the complete result summary immediately available.

**Independent Test**: Select a country with completed matches in multiple matchdays, compare both role totals and counts with all its completed matches, then switch and clear the country.

**Acceptance Scenarios**:

1. **Given** a country is selected in Venues, **When** its results load, **Then** home and away totals and outcome counts include all completed matches for that country across all groups and matchdays, including matches without a recorded group or matchday.
2. **Given** the visitor views Home and away results, **When** they inspect its controls, **Then** the Team result filters heading, group and matchday selectors, apply and clear controls, and applied-filter messages are absent.
3. **Given** the visitor selects another country or clears the selection, **When** the view updates, **Then** previous counts are removed and only the current country's unrestricted results, or the selection prompt, are presented.
4. **Given** a role has no completed matches or only unknown outcomes, **When** results load, **Then** its existing distinct explanation and exact counts remain visible and accessible.
5. **Given** results are loading or unavailable, **When** the visitor inspects the view, **Then** a relevant status is shown and previous country results are not presented as current.

### Edge Cases

- Zero goals or zero attempts are valid and must be plotted when both values are available.
- Missing, nonnumeric, non-finite or negative statistics must not be presented as zero or as valid points.
- Multiple teams may share identical coordinates; each remains independently identifiable.
- A team may have completed matches whose group or matchday is unknown; unrestricted results include them.
- An unknown result contributes to the existing unknown count rather than being classified as a win, draw or loss.
- Rapid country changes, clearing, navigation and loading errors must not restore stale results or chart data.
- Existing result labels, accessibility, other Venues insights, and unrelated views remain unchanged except for the explicitly requested removal of result filters.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The tournament overview MUST provide a scatter plot comparing total attempts on the horizontal axis with total goals on the vertical axis for national teams.
- **FR-002**: The plot MUST represent each team with both valid statistics once, using its corresponding team-summary totals; it MUST label both axes and identify the period or scope represented by those totals.
- **FR-003**: The visitor MUST be able to identify each represented team and read its exact attempts and goals using pointer, touch, keyboard and assistive technology, including when multiple teams share coordinates; the meaning MUST NOT depend on color alone.
- **FR-004**: A finite, non-negative zero MUST be treated as valid. Teams missing either valid statistic MUST be excluded and their count disclosed; missing or invalid values MUST NOT be inferred as zero.
- **FR-005**: The scatter plot MUST provide distinct loading, empty and error states, and MUST NOT present stale data as current during loading, failure or navigation.
- **FR-006**: The plot and its team details MUST remain readable and operable at desktop and 390-pixel mobile widths without page-level horizontal overflow.
- **FR-007**: Home and away result summaries in Venues MUST automatically cover all of the selected country's completed matches, across all groups and all matchdays, including matches whose group or matchday is unknown.
- **FR-008**: Venues MUST remove the Team result filters heading, group and matchday selectors, apply and clear controls, and applied-filter and filter-reset messages from the home and away results area.
- **FR-009**: Country selection, changes and clearing MUST update or clear the results without retaining prior selections, prior filter scope or stale country data.
- **FR-010**: Home and away diagrams MUST preserve their exact wins, draws, losses and unknown counts, totals, accessible descriptions and distinct no-match and unknown-only states for the new unrestricted scope.
- **FR-011**: The changes MUST preserve existing country selection, other Venues insights, existing overview visualizations and unrelated application behavior.

### Key Entities *(include if feature involves data)*

- **Team statistics**: A national team's identity and aggregate attempts and goals for the available tournament-statistics snapshot.
- **Scatter point**: A team represented at its attempts and goals coordinates, with independently accessible identity and exact values.
- **Role result**: The selected country's completed-match total and outcome counts for home or away matches across the unrestricted scope.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In test datasets, 100% of teams with valid attempts and goals are represented once at the exact corresponding coordinates, and 100% of teams with a missing or invalid value are excluded and counted.
- **SC-002**: In pointer, touch, keyboard and assistive-technology checks, 100% of tested teams, including teams at shared coordinates, can be identified with both exact values.
- **SC-003**: For every tested selected country, home and away totals and outcome counts match all of its completed matches, including records without group or matchday, and no result-filter controls are displayed.
- **SC-004**: In tested country changes, clears, loading failures and delayed responses, zero stale result counts or scatter points are presented as current.
- **SC-005**: At desktop and 390-pixel widths, all tested plot labels and team details are readable and operable without page-level horizontal overflow.

## Assumptions

- The requested scatter plot compares national teams, not individual players, and belongs on the tournament overview because it compares countries without a prior selection.
- Attempts mean total team attempts, not only attempts on target. Goals and attempts come from the same existing aggregate team-statistics snapshot; they are not per-match, per-90-minute or conversion-rate values.
- No extra country, group, matchday or player filter is introduced for the scatter plot.
- “All matchdays” also means all groups and includes completed matches with an unknown group or matchday; upcoming fixtures are excluded.
- Existing data can contain missing values, so exclusions and empty or error states remain meaningful even if the current snapshot has complete team totals.
