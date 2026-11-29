# Feature Specification: Chart Labels and Player Comparison Highlights

**Feature Branch**: `palinew` (existing branch; no branch created)

**Created**: 2026-11-29

**Status**: Draft

**Input**: Show the indicated home and away results text on the circular diagrams, and give the larger value in the Player Comparison table a light green cell background.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read result counts on the diagrams (Priority: P1)

A visitor views the selected country's completed home and away results and reads the outcome counts directly on each corresponding circular diagram rather than in a separate list underneath it.

**Why this priority**: Placing the numbers with the visual makes each result immediately understandable without looking between the diagram and a separate list.

**Independent Test**: Select a country with known home and away results, inspect both diagrams without hovering, and compare the displayed outcome counts with the underlying results.

**Acceptance Scenarios**:

1. **Given** a country and an applied result scope with classified completed matches, **When** its home and away diagrams are shown, **Then** each diagram itself visibly identifies the exact wins, draws, losses and unknown counts for its own role, including zero values, without requiring hover or a separate list beneath the diagram.
2. **Given** a diagram has one or more unknown outcomes alongside classified outcomes, **When** it is displayed, **Then** its unknown count and all other outcome counts are visible and their total agrees with the completed-match count.
3. **Given** the visitor changes the country or applies a different result scope, **When** the results finish updating, **Then** both diagrams and their counts reflect only the newly applied scope.
4. **Given** a result role has no completed matches or all outcomes are unknown, **When** no result diagram can be shown, **Then** the existing explanatory state and exact counts remain visible and accessible without inventing results.
5. **Given** a visitor uses assistive technology or a narrow screen, **When** they inspect the results, **Then** the exact counts remain accessible and visible labels remain legible without overlapping, clipping, or page-level horizontal overflow.

---

### User Story 2 - Identify larger player statistics (Priority: P1)

A visitor compares two players and can immediately identify which player has the larger value in each comparable statistic through a light green cell background.

**Why this priority**: Row-by-row emphasis makes the comparison faster without changing the existing statistics or requiring extra interpretation.

**Independent Test**: Select two players with larger, equal and unavailable values, then compare the highlighted cells in each player-comparison table with the values displayed in their rows.

**Acceptance Scenarios**:

1. **Given** both players have comparable numeric values in a table row and one displayed value is greater, **When** the comparison is shown, **Then** only the cell with the greater displayed value has a light green background.
2. **Given** the two displayed numeric values are equal, or either player's value is unavailable, **When** the row is shown, **Then** neither player's cell is highlighted as greater.
3. **Given** the comparison includes the percentile table and the original-statistics table, **When** either is displayed, **Then** the former compares displayed percentiles and the latter compares displayed original values, without changing values or labels.
4. **Given** the selected players change, **When** the new comparison is ready, **Then** highlights reflect the new values and no highlights from the previous comparison remain.
5. **Given** a visitor cannot distinguish the background color or uses assistive technology, **When** they inspect a highlighted cell, **Then** the fact that its value is greater is also conveyed without relying on color alone.

### Edge Cases

- Zero outcome counts remain explicitly visible, even when a zero-sized diagram segment cannot carry a label.
- If all outcomes are unknown or a role has no matches, preserve the distinct unavailable or empty state and exact counts instead of presenting a misleading diagram.
- Long labels, large counts, small segments, and narrow screens must not cause labels to overlap, become unreadable, or disappear.
- Player values are compared numerically at the precision displayed in each table; values that display equally are treated as tied.
- Zero is a valid player statistic. Missing or nonnumeric values are unavailable, not zero, and cannot produce a greater-value highlight.
- A larger number identifies the larger displayed value, not necessarily better sporting performance; no judgment about a statistic's desirability is implied.
- Changing selections, clearing a selection, loading, or an error must not leave the previous result counts or player highlights presented as current.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The selected country's home and away result diagrams MUST each display their role's exact wins, draws, losses and unknown counts directly within the diagram itself, without requiring hover, including categories with a count of zero.
- **FR-002**: The separate visible outcome-count list beneath each displayed result diagram MUST be removed; the completed-match total MUST remain visible in the result area.
- **FR-003**: Diagram labels and completed-match totals MUST match the existing completed-match results for the selected country, role and applied filters, and update when that scope changes.
- **FR-004**: A role with no completed matches or no classified outcomes MUST retain its existing distinct empty or unavailable explanation and provide its exact outcome counts visibly and accessibly without inventing a classified diagram.
- **FR-005**: Result counts MUST be available to assistive technology, with a meaningful association to their country and role, without requiring pointer interaction.
- **FR-006**: Diagram labels MUST remain readable and non-overlapping at desktop and narrow mobile widths, including zero values and small segments, without page-level horizontal overflow.
- **FR-007**: In the player percentile table, compare the displayed percentile values; in the original-statistics table, compare the displayed original values. Each row with two comparable values MUST give only the greater-value cell a light green background.
- **FR-008**: Comparisons MUST use the numeric values displayed at each table's precision; ties, missing values or nonnumeric values MUST leave both player cells unhighlighted. Zero MUST be treated as a valid numeric value.
- **FR-009**: Each greater-value cell MUST also expose its comparison meaning without relying solely on color, including to assistive technology. Text and other cell content MUST remain legible against the highlight.
- **FR-010**: Player highlights MUST update with the current player selection and MUST NOT change the displayed statistics, ordering, selection behavior, radar comparison, or handling of unavailable values.
- **FR-011**: Loading, empty, error, and selection-change behavior MUST NOT present stale counts or highlights as current; existing result filters and other venue insights MUST remain unchanged.

### Key Entities *(include if feature involves data)*

- **Role result**: The selected country's completed-match total and wins, draws, losses and unknown counts for one home or away role in the applied scope.
- **Player statistic comparison**: Two player values for the same statistic in one table, including their displayed precision and whether each value is available.
- **Greater-value indicator**: A visual and non-color indication attached only to the uniquely greater comparable player cell in a row.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In every tested home and away diagram with classified results, all four outcome counts are visible on the diagram without hover and exactly match the eligible results; no separate outcome-count list appears underneath.
- **SC-002**: In every tested empty, unknown-only, country-change and filter-change case, the visible or accessible outcome counts match the current role and scope, with zero stale counts.
- **SC-003**: In every tested row of both comparison tables, exactly the uniquely greater comparable displayed value is highlighted; zero tied, unavailable or nonnumeric rows are highlighted.
- **SC-004**: In keyboard and assistive-technology checks, 100% of tested result counts and greater-value indicators are available without hover or color recognition.
- **SC-005**: At desktop and 390-pixel mobile widths, all tested diagram labels and comparison cells remain legible without overlapping or page-level horizontal overflow.

## Assumptions

- The screenshot refers to the home and away completed-match diagrams in Venues, not other circular charts.
- The list of wins, draws, losses and unknown counts is the text to move onto each diagram; the completed-match total can remain elsewhere within the result area.
- Player Comparison currently presents two player-statistic tables: one for percentiles and one for original values with percentiles. Both are in scope.
- “Greater” means numerically greater displayed value, not a claim that the statistic is favorable. Equal displayed values or an unavailable value do not identify a unique greater cell.
- Existing country and player selection, result filtering, source data, and unrelated views are outside the scope of behavioral changes.
