# Feature Specification: Standings and Venue Integration

**Feature Branch**: `003-standings-venue-integration`

**Created**: 2026-11-27

**Status**: Draft

**Input**: User description: "Color each country area by its position in its group instead of coloring venue points: green for first place, red for last place, and gray for the rest. Remove the reconstructed matchday positions data table but keep its line chart. Remove the separate Standings menu and move that chart into Venues; selecting a country should show the chart for its group. The country picker should show names only, with no codes or flags, and support typing to search. Move the top navigation to the left side and use a restrained white-and-gray visual theme."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Explore group rank and venue history by country (Priority: P1)

A user opens Venues and searches for a national team by typing its country name. After selecting it, the map colors participating countries by their position in their group, highlights venues where the selected team played, and shows the matchday position line chart for that team's group.

**Why this priority**: Country selection becomes the single, direct way to explore both a team's venue history and its group's progress.

**Independent Test**: Type part of a country name, select the matching country, and verify that the map's country fills reflect group positions, the selected team's played venues are highlighted, and the line chart shows all teams in that country's group.

**Acceptance Scenarios**:

1. **Given** the user is in Venues, **When** they type part of a country name, **Then** matching country names are offered without flags or country codes.
2. **Given** the user selects a country, **When** its group is available, **Then** the map highlights venues where that team played completed matches and displays the matchday position chart for that team's group.
3. **Given** ranked countries are displayed on the map, **When** the user views them, **Then** first-place countries are green-tinted, last-place countries are red, and other ranked countries are gray.
4. **Given** the user clears the country selection, **When** the map returns to its general state, **Then** team-specific venue highlighting is removed and no country-specific group chart remains selected.

---

### User Story 2 - Keep the standings trend chart without its data table (Priority: P1)

A user accesses the existing reconstructed matchday position line chart from Venues after selecting a country. The chart keeps its current data and visual form, while its accompanying reconstructed positions data table is removed.

**Why this priority**: The line chart remains useful for understanding group progress, while the duplicate table is no longer needed and standings are no longer a separate destination.

**Independent Test**: Select a country with group history and confirm the group's line chart remains visible and unchanged in purpose, its accompanying matchday data table is absent, and no separate Standings navigation item is present.

**Acceptance Scenarios**:

1. **Given** a country is selected, **When** its group has reconstructed matchday history, **Then** the line chart shows the positions of all teams in that group across matchdays.
2. **Given** the line chart is displayed, **When** the user views the chart area, **Then** the table titled "Group [code]: reconstructed positions by matchday data" is not displayed.
3. **Given** the user navigates between application sections, **When** the navigation is displayed, **Then** there is no separate Standings menu item.
4. **Given** a selected country's group has no available matchday history, **When** the chart area is shown, **Then** a clear no-history state is displayed instead of unrelated group data.

---

### User Story 3 - Navigate using a restrained side layout (Priority: P2)

A user navigates the dashboard using a left-side navigation area and views the application with a calm, predominantly white-and-gray appearance.

**Why this priority**: Moving navigation to the side and reducing decorative color makes the requested map and chart data easier to scan.

**Independent Test**: Open the dashboard on a desktop-sized screen and verify the navigation is on the left, the content uses white and gray surfaces, and data-specific colors remain understandable.

**Acceptance Scenarios**:

1. **Given** the dashboard is open on a wide screen, **When** the user views the application shell, **Then** primary navigation appears vertically on the left rather than across the top.
2. **Given** the dashboard is open, **When** the user moves between views, **Then** the main page surfaces remain white or neutral gray, while rank colors remain distinguishable.
3. **Given** the dashboard is viewed on a narrow screen, **When** the user needs to change views, **Then** the left-side navigation remains available without obscuring the main content.

### Edge Cases

- A country name may match no teams or several names by partial search; no-result and multiple-result states must remain clear and selectable.
- A selected team may have no group history or its group may have incomplete standings; the application must not show another group's chart or invent a rank.
- A country may lack a usable map area or ranking; it must not be assigned a false first-place or last-place color.
- A selected team may have no completed matches at a mapped venue; that venue must not be highlighted for the team.
- The group history may contain only a subset of matchdays; the line chart must show only available positions without fabricating missing match results.
- At narrow screen sizes, the side navigation must remain operable and must not cover the country search, map, or chart.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The map MUST color the areas of participating countries according to their position in their own group, rather than using venue-point colors to communicate rank.
- **FR-002**: A country ranked first in its group MUST use a green-tinted fill; a country ranked last MUST use a red fill; other ranked countries MUST use a gray fill.
- **FR-003**: The rank coloring MUST use the latest available group ranking derived from completed matches and the established group ordering.
- **FR-004**: Venue markers MUST remain available for selecting individual venues and viewing their match history, but MUST NOT use their former win/draw/loss colors to represent country rank.
- **FR-005**: The country selector MUST allow users to type a country name and narrow available national teams by a case-insensitive partial name match.
- **FR-006**: Country selector suggestions and the selected value MUST show the country name only; they MUST NOT show a country code or flag.
- **FR-007**: Selecting a country MUST show the existing reconstructed matchday position line chart for the group to which that national team belongs, including the teams in that group.
- **FR-008**: The line chart MUST retain its current matchday position meaning and MUST be available from the Venues view without requiring a separate league or group selection.
- **FR-009**: The country selection MUST continue to highlight venues where the selected national team participated in a completed match, whether home or away.
- **FR-010**: Clearing the country selection MUST remove team-specific venue highlighting and clear the associated group chart selection while leaving the general venue map available.
- **FR-011**: The reconstructed matchday positions data table titled "Group [code]: reconstructed positions by matchday data" MUST be removed; the line chart MUST remain.
- **FR-012**: The application MUST NOT expose a separate Standings item in its primary navigation.
- **FR-013**: Primary navigation MUST appear on the left side of the application on wide screens and remain usable on narrow screens.
- **FR-014**: Application surfaces and controls MUST use a restrained white-and-gray palette; colors necessary to identify rank categories and chart data MAY remain.
- **FR-015**: Missing group, rank, map-area, or match data MUST be represented as unavailable or empty; the application MUST NOT invent standings, matches, or country locations.
- **FR-016**: Visible interface text MUST remain in English, consistent with the dashboard.
- **FR-017**: The map MUST provide a legend that explains the first-place, last-place, and other-ranked country colors.

### Key Entities *(include if feature involves data)*

- **National team**: A participating country identified by its display name and its group membership.
- **Group ranking**: The latest available ordering of teams in a group, based on completed match results.
- **Matchday position history**: The reconstructed positions of all teams in a group across available matchdays.
- **Country map area**: The geographic area associated with a participating country and colored by its group ranking.
- **Venue highlight**: An indication that a selected national team participated in a completed match at a venue.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For 100% of participating countries with an available rank and map area, the map uses the specified first-place, last-place, or other-place color category.
- **SC-002**: For 100% of selected teams with available group history, the displayed line chart corresponds to that team's group and contains no data from another group.
- **SC-003**: The primary navigation contains zero separate Standings items, and the chart area contains zero reconstructed matchday positions data tables.
- **SC-004**: Every country suggestion and selected country value displays a name only, and typing a partial country name returns matching names.
- **SC-005**: After a country is selected, 100% of and only venues with a completed match involving that team are highlighted.
- **SC-006**: In usability testing, at least 90% of participants can select a country and find its group chart without assistance.
- **SC-007**: On wide and narrow screen sizes, users can reach all primary views without navigation obscuring the selected view.

## Assumptions

- The existing tournament archive is the source of truth for team names, group membership, completed results, and reconstructed group positions.
- Each participating national team has one unambiguous group in the active tournament; selecting that team identifies the group chart to display.
- "First" and "last" refer to the first and final positions in the latest available reconstructed ranking for each group; other ranked positions use gray.
- The country selector reuses the existing national-team selection behavior for venue highlighting, but its visible labels no longer include flags or country codes.
- Venue markers remain neutral interaction points so users can continue selecting venues; country-area fills, not venue markers, communicate standings rank.
- The removed table is the tabular data representation accompanying the reconstructed matchday position line chart; the chart itself and its current data meaning are retained.
- On narrow screens, left-side navigation may collapse to a compact, accessible control while remaining available.
- Unranked teams or countries without a usable map area are not assigned a rank color or fabricated location.
