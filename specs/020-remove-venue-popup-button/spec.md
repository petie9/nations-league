# Feature Specification: Remove Redundant Venue Popup Button

**Feature Branch**: `palinew` (existing branch; no new branch created)

**Created**: 2026-11-29

**Status**: Draft

**Input**: User description: "Remove the button shown when I click a stadium on the map, because it loads anyway." The supplied image identifies the button as "View matches".

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Open stadium details without a redundant action (Priority: P1)

A visitor selects a stadium on the Venues map and immediately sees its completed match history and the stadium's map information. The popup does not offer a second "View matches" action that repeats the selection.

**Why this priority**: Removing an unnecessary action makes the existing automatic selection behavior clearer without changing how visitors explore stadiums.

**Independent Test**: Select a stadium on the map and verify its match history loads automatically while its popup retains its information and contains no "View matches" button.

**Acceptance Scenarios**:

1. **Given** a stadium marker is available, **When** a visitor selects it, **Then** that stadium's completed match history loads without another action and its popup has no "View matches" button.
2. **Given** a stadium popup is open, **When** a visitor reads it, **Then** its stadium name, location, group information and home result summary remain available, as does the popup close control.
3. **Given** a visitor selects another stadium, **When** its history loads, **Then** the displayed history belongs to the new selection and does not retain the previous stadium's results.
4. **Given** a visitor uses a keyboard or a touch screen, **When** they select a stadium marker, **Then** they can reach the same stadium information and automatic history without the removed button.
5. **Given** distinct stadiums share an approximate map location, **When** a visitor selects each stadium using the existing map markers or venue list, **Then** each stadium remains individually identifiable and its own history is displayed; no popup entry has a "View matches" button.
6. **Given** a visitor selects a stadium from the venue list, **When** its details are shown, **Then** the existing list-selection and map behavior remain available without requiring the removed button.

### Edge Cases

- A stadium with no completed matches shows the existing empty history message rather than another stadium's results.
- If loading a selected stadium's history fails, the visitor receives the existing error indication; removing the button does not hide the failure.
- If selections change while a history is loading, a late result for an earlier stadium must not replace the current stadium's details.
- Stadiums with shared approximate coordinates must retain separate identities and selection paths.
- A popup can still be closed, and stadium information remains readable on desktop and mobile layouts.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The stadium popup MUST NOT display a "View matches" button for any stadium entry.
- **FR-002**: Selecting a stadium marker MUST automatically load that stadium's completed match history without requiring a second selection action.
- **FR-003**: The popup MUST retain the stadium name, available location, group information, home result summary, and close control.
- **FR-004**: Stadium markers and venue-list selections MUST remain usable by keyboard, pointer, and touch, with each selection showing the correct stadium's details.
- **FR-005**: Stadiums sharing a map location MUST remain individually identifiable and selectable through existing markers or the venue list, with their own histories kept separate.
- **FR-006**: Existing loading, empty, error, and stale-selection handling MUST remain in effect when the redundant button is removed.
- **FR-007**: Removing the popup button MUST NOT alter the existing country selection, map navigation, venue-list behavior, or other venue insights.
- **FR-008**: Interface wording MUST remain in English.

### Key Entities *(include if feature involves data)*

- **Stadium**: A distinct venue with identifying information, an approximate map location where available, and a completed match history.
- **Stadium selection**: The stadium chosen by the visitor from the map or venue list, determining which history is displayed.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In all tested stadium popups, including shared-location entries, zero "View matches" buttons are shown.
- **SC-002**: In all tested marker selections, including pointer, keyboard, and touch interactions, the selected stadium's history or its appropriate empty/error state appears without an additional action.
- **SC-003**: For every tested shared-location stadium, visitors can select it independently and see only its own history.
- **SC-004**: In desktop and mobile checks, all existing popup information and the close control remain visible and usable.

## Assumptions

- The screenshot identifies the specific redundant "View matches" button; the popup itself and its close control are not to be removed.
- The existing stadium marker and venue list provide selection paths, including for stadiums sharing a location; no replacement popup action is requested.
- The existing match-history loading and error behavior is the intended behavior and must be preserved, not redesigned.
