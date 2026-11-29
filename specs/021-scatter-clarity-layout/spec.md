# Feature Specification: Scatter Plot Clarity and Layout

**Feature Branch**: `palinew` (existing branch; no new branch created)

**Created**: 2026-11-29

**Status**: Draft

**Input**: Remove the two highlighted texts under Home and away results. Move the Goals and attempts by team chart to the bottom of Overview. Explain the chart and use a differently colored circle instead of a numeric label where points coincide.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read a clearer team scatter plot (Priority: P1)

A visitor finds the goals-and-attempts chart at the bottom of Overview and can distinguish an individual team from a position shared by multiple teams without interpreting a number printed next to a point.

**Why this priority**: The visitor requested a clearer representation and a less prominent position for the chart.

**Independent Test**: Open Overview with individual and shared-position teams, verify the plot is the final content panel, compare the symbols, and inspect all teams and their exact values by pointer, keyboard, and touch.

**Acceptance Scenarios**:

1. **Given** Overview contains its existing charts, **When** the visitor views them, **Then** Goals and attempts by team is the final Overview content panel and the other panels retain their relative order.
2. **Given** a plotted position represents one team, **When** the visitor inspects the plot, **Then** it uses the standard single-team circle.
3. **Given** a plotted position represents two or more teams, **When** the visitor inspects the plot, **Then** it uses a differently colored circle instead of an adjacent numeric count.
4. **Given** a shared-position circle represents multiple teams, **When** the visitor uses pointer, touch or keyboard to inspect it, **Then** every represented team and its exact attempts and goals remain available.
5. **Given** the visitor cannot distinguish colors, **When** they view or use assistive technology to inspect the plot, **Then** a non-color distinction identifies shared positions and the meaning of the visual distinction is explained.
6. **Given** the chart is loading, empty, unavailable, or has excluded teams, **When** Overview is displayed, **Then** its existing scope, exclusion count, loading, empty and error behavior remain intact at the new location.

### User Story 2 - Remove redundant home-and-away text (Priority: P1)

A visitor sees a less cluttered Home and away results section in Venues without the two highlighted introductory and selection-prompt sentences.

**Why this priority**: The visitor explicitly identified both sentences as unnecessary.

**Independent Test**: Open Venues with no country selected, select a country and clear it; confirm both specified sentences stay absent while results and relevant status or error messages work as before.

**Acceptance Scenarios**:

1. **Given** no country is selected, **When** the visitor views Home and away results, **Then** neither “Completed results by venue role.” nor “Select a country to see its home and away results.” appears.
2. **Given** a country is selected or cleared, **When** the results area updates, **Then** neither specified sentence reappears and existing selected-country results or cleared state remain correct.
3. **Given** results are loading or unavailable, **When** the visitor views the section, **Then** the relevant loading or error status remains visible and stale results are not shown.

### Edge Cases

- More than two teams can share one displayed position; the shared marker still represents all of them and does not display a numeric count beside the circle.
- Different valid values may project to the same displayed position; all teams and their original exact values remain accessible without moving or combining their underlying data.
- Distinct, nearby positions are not merged merely because their circles visually overlap.
- Zero attempts or goals remain valid; missing or invalid values remain excluded and counted.
- The scatter plot's independent loading and failure do not disrupt other Overview panels, and navigation or delayed responses do not restore stale results.
- Rapid country changes, clearing and errors retain existing result lifecycle behavior, including accessible status messages.
- The plot, legend, team details and both sections remain usable and readable at desktop and 390-pixel mobile widths.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Overview MUST place Goals and attempts by team after all other Overview content panels without changing those panels' relative order.
- **FR-002**: The chart MUST continue to represent each eligible team's existing aggregate attempts and goals at its true plotted coordinates, retaining the existing scope and exclusion information.
- **FR-003**: The chart MUST use one visually distinct colored circle for each position representing two or more teams instead of displaying a numeric count next to that position.
- **FR-004**: A shared-position circle MUST remain distinguishable from a single-team circle without relying solely on color, and a visible explanation MUST identify the meaning of both marker types.
- **FR-005**: Pointer, touch, keyboard and assistive-technology users MUST be able to discover every team at each position and its exact attempts and goals; no team may be omitted or assigned another team's values.
- **FR-006**: Positions that are distinct in the plotted coordinate space MUST retain separate identities and coordinates even when marker shapes visually overlap.
- **FR-007**: The chart MUST preserve existing loading, empty, error, exclusion, stale-response, and navigation behavior independently of other Overview content.
- **FR-008**: Home and away results MUST NOT show “Completed results by venue role.” or “Select a country to see its home and away results.” in initial, selected, or cleared states.
- **FR-009**: Removing these two sentences MUST preserve country selection, exact home/away result counts and accessible descriptions, loading and error messages, clearing, and stale-response protection.
- **FR-010**: The modified views MUST remain readable and operable on desktop and at 390-pixel mobile widths without page-level horizontal overflow, and interface text MUST remain in English.

### Key Entities *(include if feature involves data)*

- **Team statistics**: A national team's identity and aggregate attempts and goals from the existing tournament-statistics snapshot.
- **Plotted position**: A chart position representing one or more teams, each retaining its original exact values.
- **Country result selection**: The selected country whose unrestricted completed home and away results are shown in Venues.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In all tested Overview states, the scatter panel is the last Overview content panel and all other panels keep their relative order.
- **SC-002**: For all tested single-team and shared positions, marker types are distinguishable with and without color; shared positions show no adjacent numeric count.
- **SC-003**: In pointer, touch, keyboard and assistive-technology checks, 100% of tested teams at individual and shared positions expose their names and exact attempts/goals.
- **SC-004**: Across tested initial, selected and cleared country states, neither of the two identified sentences appears; result counts and loading/error statuses remain correct.
- **SC-005**: At desktop and 390-pixel widths, the modified content is readable and operable without page-level horizontal overflow, including the marker explanation.

## Assumptions

- The requested chart is “Goals and attempts by team” in Overview; “the bottom” means after the existing Overview panels, not another application view.
- The highlighted Venues sentences are exactly “Completed results by venue role.” and “Select a country to see its home and away results.” The similarly worded results-panel heading and genuine status messages are not removal targets.
- The numeric labels currently indicate how many teams share a displayed position. A different marker color applies to any shared position with two or more teams; a visible non-color distinction and explanation make the meaning accessible.
- The visitor's request for an explanation is answered in the conversation. The interface additionally needs a concise marker explanation so the new visual encoding is understandable without relying on color.
- The existing chart compares total attempts, not just attempts on target, and total goals from the same team-statistics snapshot; it does not calculate conversion rates.
