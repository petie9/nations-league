# Feature Specification: Shot Conversion Chart

**Feature Branch**: `palinew` (existing)

**Created**: 2026-11-29

**Status**: Draft

**Input**: Show the team shot conversion measure in a diagram beside the existing chart.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Compare team conversion visually (Priority: P1)

A visitor sees an additional chart beside the goals-and-attempts scatter and can compare team conversion rates at a glance.

**Why this priority**: The visitor specifically wants the previously added efficiency measure represented visually, not only in point details.

**Independent Test**: Load teams with 5 goals from 20 attempts, 1 goal from 10 attempts and zero goals from 10 attempts. Verify their named, labeled visual marks show 25.0%, 10.0% and 0.0%, respectively.

**Acceptance Scenarios**:

1. **Given** eligible teams with positive attempts, **When** the Overview loads, **Then** a separate conversion chart next to the existing scatter shows each team and its conversion percentage to one decimal.
2. **Given** different displayed conversion percentages, **When** the chart is shown, **Then** teams appear in descending displayed percentage order and visual lengths reflect their displayed percentages relative to the highest displayed value.
3. **Given** a team has positive attempts and zero goals, **When** its conversion is shown, **Then** it remains identifiable as 0.0% even though its visual length is zero.
4. **Given** a team has zero attempts, **When** the chart is shown, **Then** its conversion is identified as unavailable separately from numeric results, not as 0.0%.
5. **Given** two teams have the same displayed conversion, **When** the chart is shown, **Then** their ordering is deterministic by team name and then team identity.

### User Story 2 - Use the charts across devices and states (Priority: P2)

A visitor can use both charts on desktop and a narrow screen, including with keyboard or assistive technology, while loading and error states remain clear.

**Why this priority**: The new comparison must not make the existing chart or the underlying data harder to use.

**Independent Test**: Check both charts at desktop and 390px, navigate the conversion chart by keyboard, and test empty and failed team data.

**Acceptance Scenarios**:

1. **Given** a wide desktop viewport, **When** team data is displayed, **Then** the scatter and conversion diagrams appear side by side; at 390px they appear one after the other without page-level horizontal overflow.
2. **Given** a conversion chart with more teams than fit at once, **When** a keyboard or touch user explores it, **Then** every team and its labeled percentage remains reachable and readable.
3. **Given** team statistics are loading, unavailable or fail to load, **When** the visitor views the panel, **Then** the existing relevant status is shown and no stale conversion results appear.
4. **Given** missing or invalid source statistics, **When** the charts load, **Then** the existing excluded count remains visible and excluded teams do not receive fabricated conversion values.
5. **Given** the existing scatter, **When** the visitor inspects or dismisses its points, **Then** its previous details, accessibility and interactions remain available.

### Edge Cases

- If all eligible teams have zero attempts, explain that conversion is unavailable and identify those teams; do not show misleading bars.
- If all positive-attempt teams have zero goals, show each as 0.0% without dividing by zero in the chart scale.
- Preserve rates greater than 100% and very large finite source values; do not cap them or display non-finite values.
- Long names, ties, many teams, loading, failures and navigation must not hide values or restore stale results.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Overview MUST provide a conversion diagram adjacent to the existing goals-and-attempts scatter at wide desktop widths and stacked with it at 390px.
- **FR-002**: The diagram MUST represent every eligible team with positive attempts exactly once using its existing goals divided by total attempts as a percentage rounded to one decimal, consistent with the scatter details.
- **FR-003**: The diagram MUST show each represented team name and percentage in descending displayed percentage order, with ties ordered by team name then team identity.
- **FR-004**: The visual mark lengths MUST be proportional to the displayed percentages relative to the largest displayed percentage; if all displayed values are zero, zero-length marks and their labels remain visible.
- **FR-005**: Teams with zero attempts MUST be named separately as unavailable, not assigned a numeric conversion; invalid or missing source statistics MUST remain excluded and counted.
- **FR-006**: The diagram MUST identify the measure and explain that it is goals divided by total attempts; rates over 100% MUST NOT be capped.
- **FR-007**: All team names and values MUST be readable without relying on color and available to keyboard, touch and assistive-technology users, including when the chart must scroll.
- **FR-008**: Existing scatter coordinates, point details and interactions, loading, empty, error, exclusion, navigation and stale-response handling MUST be preserved, with no stale conversion results.
- **FR-009**: At desktop and 390px, both diagrams and their labels MUST remain usable without page-level horizontal overflow.

### Key Entities

- **Team statistics**: Team identity and existing aggregate goals and attempts in the same snapshot used by the scatter.
- **Conversion result**: The team's one-decimal goals-per-attempt percentage, or unavailable when attempts are zero.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of tested eligible positive-attempt teams appear once with the same percentage as their scatter details, including 0.0% and values above 100%.
- **SC-002**: 100% of tested zero-attempt teams are identified as unavailable and no invalid team is assigned a conversion.
- **SC-003**: Displayed results are correctly ordered, and tested nonzero mark lengths reflect the relative displayed percentages within one percentage point of the chart scale.
- **SC-004**: At desktop and 390px, all tested names and values are reachable by keyboard or touch and there is no page-level horizontal overflow.
- **SC-005**: Existing scatter interactions and tested loading, empty, error and navigation states remain correct.

## Assumptions

- A horizontal ranked bar diagram makes comparisons readable for many teams; it uses the same snapshot and formula as the existing scatter.
- A compact scrollable chart is appropriate for the full team set; no top-N filtering is introduced.
- Ties are determined using the displayed one-decimal percentages. Data with no usable denominator is identified separately.
