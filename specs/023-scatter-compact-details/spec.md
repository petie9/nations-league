# Feature Specification: Compact Scatter Details

**Feature Branch**: `palinew` (existing)

**Created**: 2026-11-29

**Status**: Draft

**Input**: Make shared points dark green and the same size, remove the pictured snapshot and legend text, and replace the annoying nearby-positions display with a clearer alternative.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read a cleaner chart (Priority: P1)

A visitor sees an uncluttered goals-and-attempts chart, with shared positions represented by dark-green circles of the same size as individual points.

**Why this priority**: The visitor explicitly requested a quieter visual presentation.

**Independent Test**: Compare individual and shared points, including a position with more than two teams; inspect the chart's text at desktop and mobile widths.

**Acceptance Scenarios**:

1. **Given** a position shared by two or more teams, **When** it is displayed, **Then** its circle is dark green and the same size as a single-team circle, without a center dot or numeric label.
2. **Given** the scatter panel is loaded, **When** it is viewed, **Then** the pictured snapshot sentence and the two marker-legend texts are not visible.
3. **Given** teams were excluded due to missing or invalid values, **When** the panel is loaded, **Then** the exclusion count remains visibly disclosed without restoring the removed snapshot sentence.

### User Story 2 - Inspect points without a nearby-position menu (Priority: P1)

A visitor inspects team statistics through a compact, temporary display instead of the intrusive nearby-position heading and button list.

**Why this priority**: The visitor finds the current nearby-position presentation distracting, but still needs exact team values.

**Independent Test**: Inspect individual, shared and three extremely close distinct positions by pointer, touch and keyboard at desktop and 390px.

**Acceptance Scenarios**:

1. **Given** a point, **When** it is hovered, tapped or keyboard-focused, **Then** a compact temporary detail display identifies the relevant team names and exact attempts and goals.
2. **Given** a shared position or three very close distinct positions, **When** the visitor inspects the area, **Then** every represented team and its own exact values remain available without a nearby-position heading or button list.
3. **Given** an open detail display, **When** the visitor moves away, taps blank chart space, or presses Escape as appropriate to the input method, **Then** the display can be dismissed without selecting an unrelated team.
4. **Given** a keyboard or assistive-technology user, **When** they navigate the points, **Then** each position has a visible local focus indicator and an accessible name that distinguishes shared positions and exposes exact values.
5. **Given** chart interactions at desktop and 390px, **When** details appear, **Then** they remain readable without page-level horizontal overflow or large unexplained outlines.

### Edge Cases

- More than two teams can share a displayed position, including distinct exact values that project to the same position; retain all values.
- Extremely close but distinct positions remain separate and available; do not move, merge, or alter underlying data.
- Zero attempts and goals remain valid. Loading, empty, error, excluded-team, navigation and stale-response behavior remain intact.
- A long team name or many nearby teams must remain readable and reachable on a narrow screen.
- Blank space beyond the existing local interaction area must not select distant data.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Overview scatter MUST continue to compare eligible teams' aggregate attempts and goals at their true displayed positions.
- **FR-002**: Positions representing two or more teams MUST use a dark-green circle the same size as an individual circle, without an extra center dot, numeric count, or prominent extra outline.
- **FR-003**: The pictured snapshot sentence and the visible `One team` and `Center dot: multiple teams at one position` legend texts MUST be removed. A nonzero exclusion count MUST remain visible.
- **FR-004**: The `Nearby positions` heading and its button list MUST be removed; inspected team details MUST appear in a compact temporary display rather than a persistent list below the chart.
- **FR-005**: Pointer, touch and keyboard inspection MUST expose every relevant team name and its exact attempts and goals at shared positions and at very close distinct positions, without combining or altering their original data.
- **FR-006**: Keyboard focus MUST identify the current point locally; assistive technology MUST receive the team values and whether a position is shared without relying on color.
- **FR-007**: The temporary detail display MUST be dismissible through the relevant input method and MUST remain readable, including long names and multiple teams, on desktop and at 390px.
- **FR-008**: Blank chart space more than 24 screen pixels from every marker's visible edge MUST NOT select an unrelated point or produce an unexplained outline.
- **FR-009**: Existing loading, empty, error, exclusion, stale-response, and navigation behavior MUST remain intact; page-level horizontal overflow MUST NOT occur.

### Key Entities

- **Team statistic**: Team identity and exact aggregate attempts and goals from the existing snapshot.
- **Displayed position**: A visual location representing one or more teams; close positions retain separate identities.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At desktop and 390px, every tested shared marker is dark green and matches the size of an individual marker; no center dot or count appears.
- **SC-002**: The pictured snapshot and legend text, the nearby-position heading, and its selection buttons appear zero times in loaded chart states.
- **SC-003**: Pointer, touch and keyboard checks expose exact values for 100% of tested teams, including three shared teams and three extremely close distinct positions.
- **SC-004**: Details can be dismissed and are readable without page-level horizontal overflow at both tested widths; zero large irregular focus outlines appear.
- **SC-005**: All tested loading, error, empty, exclusion, navigation and delayed-response states retain their appropriate behavior.

## Assumptions

- The screenshot identifies the snapshot sentence and both legend labels for removal, not the chart title, axes, genuine loading/error messages, or a nonzero exclusion warning.
- Keep the scatter plot and show details only during inspection; a compact temporary overlay replaces the existing nearby-position menu. Distinct nearby positions may be shown together in that overlay to avoid inaccessible subpixel touch targets.
- The previous visible non-color shared-marker legend is intentionally removed; accessible labels and shared-team details retain a non-color way to identify the meaning during inspection.
- Scope is limited to the Overview goals-and-attempts chart and directly related documentation and tests.
