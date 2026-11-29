# Feature Specification: Player Comparison Visualizations

**Feature Branch**: `players`

**Created**: 2026-11-29

**Status**: Draft

**Input**: Replace the raw-statistics table in player comparison with separate per-stat visualizations, retain the percentile radar chart, add a paired horizontal percentile chart, and minimize explanatory text in favor of visuals.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Compare absolute statistics visually (Priority: P1)

A user selects two players and compares their original summary-statistic totals through compact, separate visualizations for each statistic, without relying on a raw-values table.

**Why this priority**: Separate scales keep statistics with different magnitudes, such as goals and completed passes, from distorting one another. The radar chart remains available as a quick overview.

**Independent Test**: Select two different players and verify that the radar chart and a separate comparison visualization for every available statistic appear, with each statistic's original values readable without a table.

**Acceptance Scenarios**:

1. **Given** two different players are selected, **When** their comparison loads, **Then** the percentile radar chart remains visible and each compared statistic has its own compact visualization of the players' original totals.
2. **Given** two statistics have substantially different value ranges, **When** the user compares them, **Then** each statistic is scaled independently and neither affects the other's visual scale.
3. **Given** a statistic is unavailable for one or both players, **When** its visualization is shown, **Then** the unavailable value is clearly indicated and is not represented as zero.

---

### User Story 2 - Compare percentile rankings directly (Priority: P2)

A user compares both players' percentile rankings across statistics in a horizontal paired chart, making differences easier to read precisely than from the radar chart alone.

**Why this priority**: The radar chart is useful as an overview, but a shared scale and aligned comparisons make small percentile differences easier to inspect.

**Independent Test**: Select two players with different percentile values and verify that every statistic is shown for both players on a common 0–100 scale, with missing values identified as unavailable.

**Acceptance Scenarios**:

1. **Given** two players have percentile values for a statistic, **When** the percentile comparison is displayed, **Then** both values appear as a paired horizontal comparison on the same 0–100 scale.
2. **Given** two players have similar percentile values, **When** the user inspects their comparison, **Then** the chart makes the relative ordering and numerical values discernible.
3. **Given** a percentile is unavailable, **When** the chart is displayed, **Then** it distinguishes unavailable data from a percentile of zero.

---

### User Story 3 - Scan a concise, accessible comparison (Priority: P3)

A user can understand the comparison from its visualizations and concise labels, while people using assistive technology can still access the chart values and unavailable-data states.

**Why this priority**: The requested experience emphasizes visual comparison and avoids lengthy explanatory copy without excluding users who cannot perceive the charts.

**Independent Test**: Review the loaded comparison visually and with an assistive technology or equivalent accessibility inspection; verify that no raw-values table is needed visually and that all chart data remains available non-visually.

**Acceptance Scenarios**:

1. **Given** the comparison has loaded, **When** the user scans the page, **Then** chart titles, labels, and a concise note provide necessary context without a visible raw-statistics table or redundant explanatory paragraphs.
2. **Given** a user cannot perceive the charts visually, **When** they access the comparison, **Then** they can determine the players, metric values, percentiles, and unavailable values through accessible chart descriptions.

### Edge Cases

- One or both players have an unavailable value for a statistic; it must not be shown as zero or distort the other player's scale.
- Both players have equal values, including equal zero values; the visualization must make the equality understandable.
- A statistic has a very small range or one value is zero; its scale and labels must still allow comparison.
- A comparison is viewed in a narrow viewport; the separate visualizations and labels remain usable without obscuring values.
- A player is not selected or the same player is selected twice; existing selection guidance and validation remain clear.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The comparison MUST retain the existing percentile radar chart as a quick overview of both selected players.
- **FR-002**: For each statistic currently compared, the experience MUST provide a separate visualization of the players' original summary totals.
- **FR-003**: Each original-value visualization MUST use a scale appropriate to that statistic and MUST NOT share its value scale with a different statistic.
- **FR-004**: The comparison MUST provide a paired horizontal chart of both players' percentiles for each statistic on a common 0–100 scale.
- **FR-005**: Percentile values MUST retain their existing meaning: each player's standing among players with an available value for that statistic.
- **FR-006**: Original values MUST retain their existing meaning as consolidated totals, not match-level or per-appearance rates.
- **FR-007**: Unavailable original values and percentiles MUST be visibly distinguished from numeric zero and MUST NOT be plotted as zero.
- **FR-008**: The primary visual experience MUST NOT display the raw-statistics comparison as a table.
- **FR-009**: Chart titles, metric labels, player identification, values, and concise context MUST be sufficient to interpret the visualizations without lengthy explanatory copy.
- **FR-010**: All chart values and unavailable-data states MUST remain available to users of assistive technology.
- **FR-011**: The comparison MUST continue to support the existing selection of two different players and provide clear feedback when a valid comparison cannot be shown.

### Key Entities

- **Player comparison**: A pairing of two distinct selected players whose statistics are shown together.
- **Player statistic**: An existing consolidated total for a metric such as goals, assists, attempts, completed passes, tackles, or saves; its value may be unavailable.
- **Percentile**: A statistic-specific 0–100 ranking among players with an available value for that metric; it may be unavailable when the underlying value is unavailable.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For every valid two-player comparison, all six currently supported statistics have an individual original-value visualization, and the radar chart remains present.
- **SC-002**: For every valid comparison, all supported statistics appear in the paired horizontal percentile chart, with available values shown on a common 0–100 scale.
- **SC-003**: No visible raw-statistics comparison table is required to read any of the compared original values.
- **SC-004**: In test cases with missing values, 100% of unavailable values are distinguished from zero in each visualization.
- **SC-005**: In a usability check, at least 90% of participants can identify which player has the higher percentile for a named statistic within 30 seconds.
- **SC-006**: Users relying on assistive technology can access the player names, all available chart values, and unavailable-data states without relying on visual chart perception.

## Assumptions

- The existing six statistics and their underlying values remain unchanged.
- The existing percentile population and calculation remain unchanged; comparisons are not newly restricted by position, country, or team.
- Original values remain consolidated player totals rather than being normalized by appearances.
- The current player-selection controls and the rest of the application are outside this feature's scope.
- The primary interface remains concise and visual; detailed raw data may be available through accessible chart descriptions but is not presented as a visible comparison table.
