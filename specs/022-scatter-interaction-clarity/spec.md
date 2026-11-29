# Feature Specification: Scatter Interaction Clarity

**Feature Branch**: `palinew` (existing branch)

**Created**: 2026-11-29

**Status**: Draft

**Input**: Make shared-position markers less visually prominent and prevent apparently random polygons and selections when interacting with the goals and attempts chart. An alternative chart is acceptable if it communicates the data better.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Inspect teams intentionally (Priority: P1)

A visitor explores the goals and attempts chart and sees details only for the team or shared position they intentionally inspect, without unexplained shapes appearing over the chart.

**Why this priority**: Random-looking outlines and selections make the chart confusing and obscure its data.

**Independent Test**: Inspect a single position and a shared position with a pointer, touch, and keyboard, then interact with empty chart space; verify that only intended details appear and no unrelated outline is drawn.

**Acceptance Scenarios**:

1. **Given** a visible team position, **When** the visitor points at, taps, or activates it, **Then** the correct team names and exact attempts and goals are presented.
2. **Given** blank chart space more than 24 screen pixels from every marker's visible edge, **When** the visitor clicks or taps there, **Then** no new team is selected and no new highlight or polygon appears.
3. **Given** any chart position, **When** the visitor uses pointer, touch, or keyboard interaction, **Then** no large or irregular outline appears over the chart.
4. **Given** the visitor uses the keyboard, **When** a chart item receives focus, **Then** a visible indicator identifies the focused item without obscuring other data.
5. **Given** three or more distinct positions are very close together, **When** the visitor uses pointer, touch, or keyboard, **Then** each team remains intentionally selectable and its exact values are available.

### User Story 2 - Compare positions without overpowering markers (Priority: P1)

A visitor can recognize a position representing multiple teams without it dominating the chart through a combination of increased size, contrasting color, and a heavy outline.

**Why this priority**: Excessive visual emphasis makes overlapping positions appear more important than their data warrants.

**Independent Test**: Compare single-team and shared positions and their explanation on desktop and mobile, including without relying on color.

**Acceptance Scenarios**:

1. **Given** one or more teams share a plotted position, **When** the visitor views the chart, **Then** its marker is comparable in size to a single-team marker and has no prominent extra outline.
2. **Given** a shared position, **When** the visitor identifies it, **Then** its meaning is explained and distinguishable without relying solely on color.
3. **Given** a shared position representing two or more teams, **When** the visitor inspects it, **Then** all represented teams and their exact values are shown without a numeric count beside the marker.

### Edge Cases

- Distinct positions can overlap visually or be separated by less than a touch target; each must remain reachable without changing or merging the underlying values.
- More than two teams can occupy a shared displayed position, including when distinct exact values map to the same position; show each original value.
- A selected or focused item must not obscure adjacent data; blank-space interactions must not select a distant item. An earlier selection may remain or be cleared.
- Zero values, excluded teams, empty results, loading, failures, navigation, and delayed responses retain their existing behavior.
- The display and interactions remain usable at desktop and 390-pixel mobile widths, including with assistive technology.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Overview MUST retain a clear comparison of each eligible team's aggregate attempts and goals at its true values, including the existing scope and exclusion information.
- **FR-002**: Clicking or tapping blank space more than 24 screen pixels from every marker's visible edge MUST NOT select another item or create a new highlight, polygon, or other unrelated shape.
- **FR-003**: Pointing at, tapping, or using the keyboard to inspect a displayed item MUST expose the correct team names and exact attempts and goals; an item representing multiple teams MUST expose every represented team.
- **FR-004**: Keyboard focus MUST be visibly associated with its focused item and MUST NOT draw a large or irregular boundary across the chart.
- **FR-005**: Shared-position markers MUST be comparable in size to individual markers and MUST NOT combine a larger size with a heavy extra outline. They MUST remain identifiable without relying only on color, with a visible explanation of their meaning.
- **FR-006**: Distinct, closely spaced positions MUST remain individually discoverable by pointer, touch, keyboard, and assistive technology, including when three or more markers overlap or are separated by less than a touch target. Their original coordinates and exact values MUST be preserved.
- **FR-007**: Shared positions MUST not display a numeric count beside the marker; all represented teams and their original values MUST remain discoverable.
- **FR-008**: Existing independent loading, empty, error, exclusion, stale-response, and navigation behavior MUST remain intact.
- **FR-009**: The chart and its details MUST remain readable and operable without page-level horizontal overflow at desktop and 390-pixel mobile widths; interface text remains in English.

### Key Entities

- **Team statistics**: A team's identity and aggregate attempts and goals in the existing tournament snapshot.
- **Displayed position**: A visual location representing one or more teams while retaining each team's exact values.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Across tested pointer, touch, and keyboard interactions, zero large or irregular outlines appear, and every keyboard-focused item has a visible local indicator.
- **SC-002**: In tests of blank chart space more than 24 screen pixels from every marker's visible edge, 100% of clicks and taps create no new selection or highlight.
- **SC-003**: At desktop and 390-pixel widths, 100% of tested individual and shared positions, including three or more very close distinct positions, expose the correct team names and exact values through pointer, touch, and keyboard.
- **SC-004**: At both tested widths, shared markers are not larger than individual markers, have no heavy extra outline, and can be identified without color alone using the visible explanation.
- **SC-005**: All tested loading, empty, error, excluded-team, navigation, and delayed-response states retain their existing behavior, with no page-level horizontal overflow.

## Assumptions

- The affected display is the existing Goals and attempts by team chart at the bottom of Overview; other charts and views are outside this feature.
- Keep the existing scatter comparison unless a different visualization is necessary to satisfy the interaction and clarity requirements; preserve the same comparison and exact data either way.
- Empty-space interactions do not select a distant point; a reasonable local interaction area around a marker is allowed, and close positions may use a clear disambiguation mechanism.
- Retain the previous non-color accessibility distinction, but make it subtle rather than using the current enlarged, heavily outlined shared marker.
- The current chart consumes the existing tournament team-statistics snapshot and represents total attempts, not only attempts on target.
