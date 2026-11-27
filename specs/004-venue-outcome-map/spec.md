# Feature Specification: Venue Outcome Map and Country Selection

**Feature Branch**: `004-venue-outcome-map`

**Created**: 2026-11-27

**Status**: Draft

**Input**: User description: "In Venues, allow countries to be selected from a list as well as by typing. Restore the previous normal map appearance: show match locations as points. Each point's outline must have one segment per completed match played there by the home team: green for a home win, red for a home loss, and gray for a draw. The point's center must show the divisions and groups in which matches were played there, for example A1, B2, B1."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read venue outcomes on a normal map (Priority: P1)

A user opens Venues and sees a conventional geographic map with match venues marked as points, rather than country areas colored by standings rank. The point outline communicates the home team's results at that venue, and its center identifies the groups represented by matches there.

**Why this priority**: The map is the main way to locate match venues and compare their home results at a glance.

**Independent Test**: Compare venue points for a venue with one match and another with wins, losses, and draws against the completed match records. Confirm each result has its matching outline segment and the center displays the venue's group codes.

**Acceptance Scenarios**:

1. **Given** a venue has a completed home win, **When** its point is shown, **Then** its outline includes one green segment for that match.
2. **Given** a venue has completed home wins, losses, and draws, **When** its point is shown, **Then** its outline contains one green, red, or gray segment per match according to the home result.
3. **Given** completed matches at a venue belong to one or more groups, **When** its point is shown, **Then** its center displays each distinct group code represented there, such as A1, B2, or B1.
4. **Given** the map is open, **When** the user inspects it, **Then** it shows an ordinary geographic base map with venue points and does not color country areas by group rank.
5. **Given** a venue has several outcome segments or group codes, **When** the user inspects its details, **Then** readable text exposes its home win/draw/loss counts and every distinct group code, independently of color.

---

### User Story 2 - Select a country from a list or by typing (Priority: P1)

A user can browse a list of participating countries in Venues or type part of a country name to narrow the list. Selecting a country keeps the existing behavior: its played venues are highlighted and its group's matchday-position chart is shown.

**Why this priority**: Browsing makes country selection possible without knowing or typing a name, while search remains convenient for a long list.

**Independent Test**: Open the country selector without typing and select a country from the available list; then repeat by typing a partial name. Verify the selected country, its completed-match venues, and its group's chart.

**Acceptance Scenarios**:

1. **Given** the country selector is opened with an empty query, **When** the user browses its options, **Then** participating countries are available without requiring text input.
2. **Given** the user types part of a country name, **When** the options update, **Then** matching names are found case-insensitively and unmatched names produce a clear no-results state.
3. **Given** the user selects a country, **When** the map and chart update, **Then** only venues with a completed match involving that team are highlighted and the chart shows that team's group.
4. **Given** the user clears the selection, **When** the view resets, **Then** team-specific venue highlights and the country-specific chart are cleared while the general map remains available.

---

### User Story 3 - Explore and distinguish nearby venues (Priority: P2)

A user zooms or pans the map and can inspect each stadium separately, including when several stadiums share the same approximate map location.

**Why this priority**: Venue coordinates may be approximate or shared, so the map must remain useful without merging distinct stadium histories.

**Independent Test**: Zoom and pan to a city with multiple stadiums at the same map point, choose each stadium, and verify its own match history, outcome segments, and group codes.

**Acceptance Scenarios**:

1. **Given** the map is open, **When** the user zooms or pans, **Then** the visible geographic area and scale change.
2. **Given** distinct venues share a map location, **When** the user selects that point, **Then** each venue can be identified and selected separately.
3. **Given** a venue has no completed home result, **When** it is shown, **Then** the marker does not imply a win, draw, or loss that is not present in the records.

### Edge Cases

- Scheduled fixtures, incomplete scores, and matches without a reliable venue must not create outcome segments.
- A finished match with a known group but missing scores may contribute its group code, but it must not create an outcome segment.
- A venue with one completed home match still has one outcome segment; a venue with no completed home match has no fabricated outcome segment.
- Several completed matches may share the same group code at one venue; the center label lists that code once while the outline still has one segment per match.
- A venue may have matches from several groups; every distinct group code must remain discoverable in the point label or its accessible details.
- Different stadiums may have identical or overlapping approximate coordinates; their outcome data, group labels, and match histories must remain distinct.
- A country may have no completed matches or no usable venue coordinates; selection must not create false highlights or locations.
- A selected country's group may have no reconstructed history; the existing chart area must show its clear empty state rather than another group's data.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Venues map MUST show a conventional geographic base map with match venues represented by points; it MUST NOT use country-area fills to communicate group standings.
- **FR-002**: Each mapped venue point MUST communicate the outcomes of completed matches played at that venue by the home team.
- **FR-003**: The point outline MUST contain one segment for each completed match at the venue where the home team and both scores are known.
- **FR-004**: Each outcome segment MUST be green for a home win, red for a home loss, and gray for a draw. Scheduled fixtures and matches with incomplete scores MUST NOT contribute segments.
- **FR-005**: The center of a venue point MUST display the distinct group codes represented by completed matches at that venue, including the division letter and group number (for example, A1, B2, B1). Repeated matches in the same group MUST NOT duplicate the center label.
- **FR-006**: When all group codes cannot be read in the point center, the venue's accessible details MUST expose every represented code without omitting or inventing one.
- **FR-007**: The country selector MUST expose the participating-country options for browsing without requiring a query.
- **FR-008**: The country selector MUST also allow case-insensitive partial-name typing to narrow those options and MUST show a clear no-results state.
- **FR-009**: Country options and the selected value MUST show country names only, without team codes or flags.
- **FR-010**: Selecting a country MUST highlight every mapped venue with a completed match involving that team, whether home or away, and MUST show the existing group matchday-position chart for that team's group.
- **FR-011**: Clearing the country selection MUST remove team-specific venue highlighting and clear the associated group chart while leaving the general map available.
- **FR-012**: Users MUST be able to zoom and pan the map.
- **FR-013**: Venues sharing or overlapping a map location MUST remain individually identifiable and selectable; each selection MUST retain that venue's own outcomes, group codes, and match history.
- **FR-014**: Approximate or unavailable venue locations MUST retain their existing precision or unavailable indication; the map MUST NOT present an approximate city point as an exact stadium location.
- **FR-015**: Missing match outcomes, group codes, country associations, and locations MUST be represented as unavailable; they MUST NOT be inferred or fabricated.
- **FR-016**: Venue points MUST provide a non-color way to discover their home win, draw, and loss counts and their group codes.
- **FR-017**: Visible interface text MUST remain in English, consistent with the dashboard.

### Key Entities *(include if feature involves data)*

- **Venue**: A distinct stadium with its available location, completed match history, and map precision.
- **Completed venue match**: A completed match associated with a venue, its home and away teams, score, and group.
- **Home outcome**: The home team's win, draw, or loss in a completed venue match.
- **Venue group label**: A distinct division-and-group code, such as A1, represented by completed matches at a venue.
- **National team selection**: A participating country chosen from the list or by typing, used to highlight venues and select the related group chart.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For 100% of mapped venues, the number and colors of outline segments match the completed home wins, losses, and draws recorded for that venue.
- **SC-002**: For 100% of mapped venues with completed matches, every distinct group code represented by those matches is shown in the point center or its accessible details, with no unrelated code.
- **SC-003**: Users can select any participating country from the list without typing, and partial-name search returns all and only matching options.
- **SC-004**: After a country is selected, 100% of and only venues with a completed match involving that team are highlighted, and its group's chart is shown.
- **SC-005**: The map displays zero standings-colored country areas and retains selectable points for all venues with usable location data.
- **SC-006**: In usability testing, at least 90% of participants can select a country and identify a venue's home outcome and group code without assistance.
- **SC-007**: At a shared map location, users can inspect each distinct venue and see only its own match history and outcome information.

## Assumptions

- “Restore the previous normal map” means retain the geographic base map and venue points, and remove standings-rank coloring from country areas; it does not undo the existing Venues group chart, sidebar, or neutral application theme.
- The list contains participating national teams in the current archive, not every country worldwide. The user can browse the list or type to filter it.
- A group code such as A1 combines the division letter and group number. The point center lists the distinct codes from completed matches played at that venue.
- Outcome segments count completed, score-complete matches associated with a venue where the archive identifies a home team; wins, draws, and losses are always from that home team's perspective.
- Existing venue coordinates remain the source of truth. City-level coordinates continue to be labelled approximate and are not represented as exact stadium coordinates.
- Multiple stadiums at a shared map point remain separate venue records and can be selected individually.
- Country selection continues to highlight venues where the selected team participated and show that team's existing group history chart.
