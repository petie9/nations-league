# Feature Specification: Venue Journey Display and Consistency

**Feature Branch**: `not-created`

**Created**: 2026-11-29

**Status**: Draft

**Input**: User description: "Remove stadium-order numbers from the Venues journey map and remove the redundant numbered stop list from Journey Details, while retaining the From-To distance table. Investigate and fix journey inconsistencies, including a missing final Slovak stadium/distance and the Hungary journey."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read a clear journey map and its details (Priority: P1)

A visitor explores a selected national team's journey in Venues. The map shows journey stops without order numbers, and Journey Details presents the From-To distance table without repeating the full stop sequence as a numbered list.

**Why this priority**: Removing duplicate ordering labels makes the map and its details easier to scan while retaining the useful leg-by-leg distances.

**Independent Test**: Select a team with at least two journey stops and verify that its map markers have no order numbers, the numbered stop list is absent, and the From-To distance table remains available and ordered.

**Acceptance Scenarios**:

1. **Given** a team journey is shown on the Venues map, **When** the visitor views its stops, **Then** journey markers do not display stadium-order numbers.
2. **Given** Journey Details is open for a team with multiple stops, **When** the visitor reviews the details, **Then** the separate numbered stop sequence is absent and the From-To distance table remains available.
3. **Given** journey order is no longer printed beside map markers, **When** the visitor needs to understand stop order and distances, **Then** the From-To table still presents consecutive stops in journey order with their distance or unavailable state.
4. **Given** a venue has an existing map marker outside the selected journey overlay, **When** the visitor browses venue information, **Then** its existing selection and history behavior remains unchanged.

---

### User Story 2 - See every stop and leg in a consistent journey (Priority: P1)

A visitor selects a national team and sees the same complete, correctly ordered journey in the map and From-To table, including the final match venue and its leg from the preceding stop.

**Why this priority**: Missing a final stadium or distance makes the travel analysis incomplete and can make the map and details appear to describe different journeys.

**Independent Test**: Compare journeys for Hungary and for a team whose final two matches are at the same Slovak stadium with their completed match records. Verify that every stop and each consecutive leg appears once, including the final leg.

**Acceptance Scenarios**:

1. **Given** a selected team's completed matches have four ordered stops, **When** the journey is displayed, **Then** the map and From-To table represent all four stops and all three consecutive legs, including the leg to the final stop.
2. **Given** Hungary's sample journey contains Puskás Aréna (2026-09-25), Clearer Twist National Stadium at Windsor Park (2026-09-28), Puskás Aréna (2026-10-02), and Štadión Antona Malatinského (2026-10-05), **When** Journey Details is displayed, **Then** the table includes the three consecutive legs with the supplied estimates of 1902.4 km, 1902.4 km, and 145.9 km respectively.
3. **Given** a team's last two completed matches are both at Štadión Antona Malatinského in Trnava, **When** its journey is displayed, **Then** the final stop is present and the final From-To row is present with the calculated distance, including 0.0 km when both stops use the same coordinates.
4. **Given** a selected team's journey is displayed in more than one place, **When** the visitor compares the stops and legs, **Then** the map and table use the same match set, order, and adjacent stop pairs.
5. **Given** a match venue or its location is unavailable, **When** the journey is displayed, **Then** the affected stop or leg is explicitly identified as unavailable; the system does not omit the final stop silently, invent a distance, or connect across an unavailable stop.

### Edge Cases

- A journey with fewer than two completed matches has no leg rows and is not presented as a measured zero-distance journey.
- Repeated matches at the same venue remain distinct stops; a measurable same-coordinate leg is shown as 0.0 km, not dropped.
- An unavailable final location remains identifiable as the final stop, while its incoming distance is marked unavailable.
- A selected team may appear as either the home or away team; both roles contribute to its completed-match journey.
- Empty results, loading, and failures must not leave the previous team's stops or distances presented as current.
- Removing map order numbers must not remove access to stop identity, journey order, or distances from the accessible details.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The journey map MUST NOT show stadium-order numbers on markers in the selected team's journey overlay.
- **FR-002**: Journey Details MUST omit the separate numbered list of journey stops.
- **FR-003**: Journey Details MUST retain the From-To distance table, showing consecutive stops in journey order and each leg's distance or explicit unavailable state.
- **FR-004**: The map and From-To table MUST represent the same selected team's completed-match stops in the same chronological order, including matches where that team played at home or away.
- **FR-005**: For N ordered stops, the journey MUST account for each of the N-1 consecutive legs, including the leg into the final stop. An unavailable leg MUST remain represented with its unavailable state rather than being silently omitted or bridged.
- **FR-006**: Each stop MUST retain enough venue and match information in the journey experience to identify it, even though its map marker has no order number and the numbered stop list is removed.
- **FR-007**: A measurable leg MUST use the existing estimated-distance behavior and display its distance to one decimal place; equal coordinates MUST be represented as a valid 0.0 km leg.
- **FR-008**: The experience MUST keep venue selection, venue history, map controls, and journey accessibility usable after the presentation changes.
- **FR-009**: Changing or clearing the selected team, or encountering a loading or error state, MUST NOT display stale stops or leg distances as belonging to the current selection.
- **FR-010**: The reported inconsistency MUST be checked against completed matches and the displayed journey; the experience MUST not present different match inclusion or ordering across the map and From-To table.

### Key Entities *(include if feature involves data)*

- **Journey stop**: A selected team's completed-match venue, with its match date and identifiable venue, in chronological order.
- **Journey leg**: The consecutive pair of journey stops and its estimated distance or explicit unavailable state.
- **Selected national team**: The team whose completed home and away matches define the displayed journey.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In all tested journey map states, zero markers in the journey overlay display a stadium-order number.
- **SC-002**: In all tested Journey Details states, zero separate numbered stop lists are shown, while the From-To distance table remains available whenever a journey has at least one leg.
- **SC-003**: For every test journey with N ordered stops, all N stops are represented and exactly N-1 adjacent legs are represented, including its final stop and incoming leg; unavailable legs are explicitly identified.
- **SC-004**: For the supplied Hungary sample journey, the three table legs and displayed one-decimal estimates match 1902.4 km, 1902.4 km, and 145.9 km.
- **SC-005**: For the supplied Trnava repeat-venue case, the final stop and final table row are present, with 0.0 km shown when the repeated stops have identical coordinates.
- **SC-006**: For reference journeys that include home and away matches, repeated venues, missing locations, team changes, and cleared selection, map stops and table legs match the same completed-match sequence with no stale or invented data.

## Assumptions

- The existing completed-match journey scope, chronological ordering, and approximate host-city distance semantics remain authoritative.
- The numbered sequence in Journey Details is redundant with the From-To table and is removed entirely; the From-To table itself remains.
- “Stadium-order numbers on the map” refers to markers representing stops in the selected team's journey, not unrelated venue-map markers.
- The underlying cause of the reported omission or discrepancy is not assumed in this specification; implementation must compare the map and table against the same completed-match sequence and correct the divergence.
- The supplied Hungarian distances are the expected values for the described sample journey, rounded to one decimal place.
