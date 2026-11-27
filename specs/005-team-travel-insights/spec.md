# Feature Specification: Team travel and tournament insights

**Feature Branch**: `pali`

**Created**: 2026-11-27

**Status**: Draft

**Input**: User description: "Measure how far a team traveled between stadiums using coordinates and present it in an imaginative chart. Show completed match results in Overview in a richer way than a simple bar chart. Overview and Teams may be merged. Fix wheel zoom over the Venues map sometimes scrolling the outer page."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Explore a team's estimated travel (Priority: P1)

A visitor selects a national team and explores its journey between completed match venues, seeing the total estimated distance and how each successive leg contributes to it.

**Why this priority**: The new travel analysis is the principal new insight requested and turns venue locations into a useful team-level comparison.

**Independent Test**: Select a team with at least three completed matches at known locations; verify the ordered journey, individual distances, total, and accessible values against the match and location records.

**Acceptance Scenarios**:

1. **Given** a team has at least two chronologically ordered completed matches with known venue coordinates, **When** the visitor selects it, **Then** a journey visualization shows its consecutive venue-to-venue legs, their distances in kilometers, and the total estimated distance.
2. **Given** two successive matches use the same coordinates, **When** their journey is displayed, **Then** that leg is included with a distance of zero.
3. **Given** a match in the sequence has no usable location, **When** the visitor views the journey, **Then** affected legs are identified as unavailable, the known-leg total is labeled incomplete, and no direct leg is invented across the missing venue.
4. **Given** the visitor cannot use or interpret the visual chart, **When** they access its text alternative, **Then** the ordered venues, match dates, leg distances or unavailable states, and total are available without relying on color or pointer interaction.

---

### User Story 2 - Understand completed match results in context (Priority: P2)

A visitor explores the tournament's completed results through a richer visualization that shows how home wins, draws, and away wins vary over matchdays, rather than only three aggregate bars.

**Why this priority**: A breakdown across the tournament makes the existing result totals more informative without losing their current meaning.

**Independent Test**: Apply an existing competition, matchday, or date filter and compare the visual breakdown and accessible values with the corresponding completed matches.

**Acceptance Scenarios**:

1. **Given** completed matches across multiple matchdays, **When** the visitor opens Overview, **Then** they can see result counts by matchday and outcome alongside the overall home-win, draw, and away-win counts.
2. **Given** an Overview filter is applied, **When** the results update, **Then** the breakdown, overall counts, and existing tournament totals reflect the same filtered matches, and upcoming fixtures are not counted as completed results.
3. **Given** no completed matches match the filters, **When** the view updates, **Then** it clearly reports the empty state rather than showing stale or misleading results.

---

### User Story 3 - Navigate the venue map without accidental page scrolling (Priority: P2)

A visitor uses the mouse wheel or a trackpad over the Venues map to zoom without unexpectedly moving the surrounding page.

**Why this priority**: Reliable map interaction removes a recurring obstacle to exploring venues.

**Independent Test**: Position the pointer over the map, zoom in and out repeatedly, including at the zoom limits, and check that the page remains stationary; then scroll outside the map and verify normal page scrolling.

**Acceptance Scenarios**:

1. **Given** the pointer is over the map, **When** the visitor uses the wheel or trackpad to zoom, **Then** the map responds within its supported zoom range and the outer page does not scroll.
2. **Given** the map has reached a zoom limit, **When** the visitor continues scrolling over the map, **Then** the page remains stationary.
3. **Given** the pointer is outside the map, **When** the visitor scrolls, **Then** normal page scrolling remains available, and existing map controls, venue selection, and keyboard access remain usable.

---

### User Story 4 - Find overview and team analysis together (Priority: P3)

A visitor accesses tournament-wide results, team home/away comparisons, and travel insights from a consolidated Overview and Teams experience.

**Why this priority**: Grouping related analytics makes the additional team insights easier to find while preserving existing capabilities.

**Independent Test**: Open the consolidated area, change the selected team, and use the existing filters to verify both tournament metrics and team home/away comparisons remain available.

**Acceptance Scenarios**:

1. **Given** a visitor opens the consolidated Overview and Teams area, **When** they explore it, **Then** tournament totals, completed results, team selection, home/away win-draw-loss comparisons, and team travel insights are available.
2. **Given** a visitor selects a different team or changes a filter, **When** the affected analysis updates, **Then** the labels and data identify the relevant team and filter scope without changing unrelated views.

### Edge Cases

- A team with fewer than two completed matches has no measurable leg: show an explanatory empty state rather than implying observed travel was zero.
- Upcoming fixtures do not create legs or contribute to travel totals. The calculation does not infer a trip before the first match, after the last match, or via a team's home base.
- Matches whose relative order cannot be established are identified as unavailable for a reliable journey; the display does not invent an ordering or bridge over them.
- Missing, invalid, or unavailable coordinates make both adjacent legs unavailable; known legs remain visible and any total is explicitly labeled incomplete. If no leg is measurable, no numeric travel total is presented.
- Different venues sharing city-level coordinates can produce a zero-distance leg; the estimate does not imply they are the same stadium.
- Equal kickoff times use a stable match identifier as a tie-breaker; a missing kickoff time may use a known date only when that still establishes a unique order.
- A filter yielding no matches shows an empty state; it must not join venues across excluded matches and represent the resulting distance as an actual consecutive leg.
- If data cannot be loaded, the affected analysis reports the failure and does not present previous results as current.
- Map tile failure does not remove venue history, other analytics, or access to the page outside the map.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The experience MUST let visitors select any available national team and view travel between its consecutive completed match venues in chronological order.
- **FR-002**: Each measurable leg MUST use the shortest surface distance between its venue coordinates, expressed in kilometers. The total MUST be the sum of unrounded measurable leg distances; displayed leg distances and totals MUST be rounded to one decimal place.
- **FR-003**: The travel visualization MUST show the venue sequence and each leg's contribution to the total, distinguish individual legs, and provide an equivalent text or table representation with venue names, match dates, distances, and completeness.
- **FR-004**: The travel display MUST label distances as estimates based on available approximate city-level coordinates, not actual routes, modes of transport, or exact stadium positions.
- **FR-005**: The experience MUST identify missing or invalid venue locations and ambiguous ordering, never bridge across an unavailable match, and distinguish a partial known-leg total from a complete total and from an unavailable total.
- **FR-006**: The travel journey MUST use completed matches only and MUST NOT infer travel to the first venue, from the last venue, or between matches via unrecorded locations.
- **FR-007**: Overview MUST replace its simple aggregate result bar chart with a visualization showing home-win, draw, and away-win counts by matchday as well as overall counts, with a nonvisual equivalent.
- **FR-008**: Existing Overview league, group, matchday, and date filters MUST continue to apply consistently to tournament results and totals. Results and totals MUST exclude upcoming fixtures where the metric is explicitly about completed matches.
- **FR-009**: Overview and Teams MUST be consolidated into one navigable area that retains the existing tournament totals and team home/away win-draw-loss analysis, including team selection and their existing applicable filters.
- **FR-010**: Any filter applied to travel MUST preserve the full chronological match sequence when determining adjacency; excluded matches MUST NOT create fictitious direct legs. The selected scope and completeness MUST be apparent to the visitor.
- **FR-011**: Wheel and trackpad scrolling over the map MUST zoom the map without scrolling the surrounding page, including at zoom limits; scrolling outside the map MUST continue to scroll the page normally.
- **FR-012**: The consolidated area and map MUST retain accessible controls, text alternatives, existing venue selection and match history, and clear loading, empty, and error states.

### Key Entities *(include if feature involves data)*

- **Team**: A national team selectable for analysis, associated with its completed matches.
- **Completed match**: A played fixture with participating teams, a date and available kickoff time, matchday, outcome, and a venue when known.
- **Venue location**: A stadium or host city and its available coordinates and precision; multiple venues may share coordinates.
- **Travel leg**: A pair of consecutive team matches, their ordered venues, and either an estimated distance or an unavailable reason.
- **Result breakdown**: Counts of home wins, draws, and away wins by matchday and overall within the selected tournament filters.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For a reference set of at least five teams covering different venues, shared coordinates, and missing locations, 100% of displayed measurable legs and totals match independently calculated shortest-surface distances to the stated one-decimal precision.
- **SC-002**: In a reference set with missing locations, no unavailable leg is reported as zero or bridged, and 100% of incomplete or unavailable totals are labeled accordingly.
- **SC-003**: For every matchday and outcome in a filtered reference set, displayed counts equal the source completed matches, and matchday counts sum to the corresponding overall counts.
- **SC-004**: In a usability check, at least 90% of participants can select a team, identify its total and longest measurable leg, and find the home/away result comparison within two minutes.
- **SC-005**: Across 20 repeated zoom gestures over the map, including gestures at both zoom limits, the surrounding page moves zero times; scrolling outside the map remains functional.
- **SC-006**: All travel and result values needed to answer the primary questions are available through a keyboard-accessible text alternative without relying on color.

## Assumptions

- The existing archive and venue location lookup are the authoritative data sources; their host-city coordinates are approximate and may be missing.
- The journey covers only successive completed matches in the available archive; it is a geographic lower-bound estimate rather than a record of actual travel.
- A stable identifier resolves equal known kickoff times for reproducible ordering; ambiguous dates without sufficient time information are not guessed.
- Overview and Teams are merged as permitted by the request; other existing navigation areas and their capabilities remain in scope for regression preservation, not redesign.
- The existing English-language interface and existing match filter semantics are retained. The travel analysis may be unfiltered; if filters are offered, they follow FR-010.
- No new location collection, actual-route reconstruction, upcoming-match travel prediction, or expansion of player analytics is included.
