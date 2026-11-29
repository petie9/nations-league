# Feature Specification: Team Shot Efficiency

**Feature Branch**: `palinew` (existing)

**Created**: 2026-11-29

**Status**: Draft

**Input**: Add a measure of goals per attempt to the pictured goals-and-attempts team chart; choose an appropriate presentation.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Inspect team efficiency (Priority: P1)

A visitor inspecting a team in the Overview scatter plot can see how often its attempts result in goals alongside the existing totals.

**Why this priority**: A conversion measure makes the relationship between attempts and goals directly understandable.

**Independent Test**: Inspect a team with 5 goals and 20 attempts by pointer, keyboard, and touch; verify its totals and 25.0% conversion are available.

**Acceptance Scenarios**:

1. **Given** a team has positive attempts, **When** its point is inspected, **Then** its name, exact attempts and goals, and goals divided by attempts as a percentage rounded to one decimal place are displayed and accessible.
2. **Given** a team has positive attempts and zero goals, **When** its point is inspected, **Then** its conversion is 0.0%.
3. **Given** a team has zero attempts, **When** its point is inspected, **Then** conversion is identified as unavailable rather than displayed as zero or an infinite value.
4. **Given** several teams share or are near a position, **When** they are inspected, **Then** each team's own totals and conversion are shown without merging their data.

### User Story 2 - Understand and compare the measure (Priority: P2)

A visitor understands what the conversion percentage means and can compare it between teams without losing the existing scatter plot.

**Why this priority**: A clearly defined measure prevents confusing efficiency with the number of goals or attempts.

**Independent Test**: Read the chart's explanation, inspect two teams with different conversion rates, and verify both remain identifiable with their existing totals.

**Acceptance Scenarios**:

1. **Given** the chart is displayed, **When** the visitor reads its explanation, **Then** it identifies conversion as goals divided by total attempts, expressed as a percentage.
2. **Given** two teams have different conversion rates, **When** the visitor inspects each, **Then** the correct percentage is available for comparison.
3. **Given** the chart is viewed on desktop or at 390 pixels, **When** details are shown, **Then** the explanation and details remain readable and operable without page-level horizontal overflow.

### Edge Cases

- Zero attempts make conversion unavailable, including if goals are nonzero; zero goals with positive attempts is a valid 0.0%.
- Preserve the computed ratio even if goals exceed attempts; do not cap or silently change the source totals.
- Existing invalid or missing statistics remain excluded and disclosed; no fabricated conversion is shown.
- Shared or very close points, long names, loading, empty, error, navigation and stale-response behavior remain supported.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Overview goals-and-attempts chart MUST show each inspected team's conversion as goals divided by total attempts, multiplied by 100 and rounded to one decimal place.
- **FR-002**: Conversion MUST be clearly labeled as a percentage and the chart MUST explain its formula and that attempts mean total attempts.
- **FR-003**: Teams with zero attempts MUST show conversion as unavailable; positive attempts and zero goals MUST show 0.0%.
- **FR-004**: The conversion MUST use each team's own original totals, including for shared and nearby positions; values above 100% MUST NOT be capped.
- **FR-005**: The same team name, exact totals and conversion MUST be available through pointer, touch, keyboard and assistive technology; the chart's existing interaction and dismissal behavior MUST remain intact.
- **FR-006**: Existing eligible points, coordinates, axis labels, exclusion count, and loading, empty, error, and stale-response behavior MUST remain unchanged.
- **FR-007**: The explanation and details MUST remain readable at desktop and 390-pixel widths without page-level horizontal overflow.

### Key Entities

- **Team statistics**: A team's identity and existing aggregate goals and total attempts for the same statistics snapshot.
- **Conversion**: Goals per attempt expressed as a percentage; unavailable when attempts are zero.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All tested positive-attempt teams show conversion rounded to one decimal place, including 5 goals from 20 attempts (25.0%) and zero goals (0.0%).
- **SC-002**: All tested zero-attempt teams show conversion as unavailable, without non-finite numeric values.
- **SC-003**: All tested shared and nearby teams expose their own name, exact totals, and conversion through pointer, touch, and keyboard, with equivalent accessible names.
- **SC-004**: The formula is visible, and details are readable at desktop and 390-pixel widths without page-level horizontal overflow.
- **SC-005**: Existing chart states, point positions and dismissal interactions pass their relevant regression checks.

## Assumptions

- The screenshot identifies the existing Overview team scatter plot, not player statistics or a new dashboard.
- Attempts and goals are the existing aggregate team statistics for the same snapshot; this ratio is a descriptive measure, not an attribution of individual goals to recorded shots.
- A concise percentage in the existing point details and a visible formula provide the requested measure without adding a separate ranking or changing the axes.
- Source totals may be inconsistent, so the raw ratio is not capped; teams already excluded from the chart stay excluded.
