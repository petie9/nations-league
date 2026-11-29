# Feature Specification: Visual travel and tournament insights

**Feature Branch**: `pali`

**Created**: 2026-11-27

**Status**: Draft

**Input**: User description: "Az overview -ban a távolságokat mozgassuk át a venues fülre és jobban vizualizálhatnánk. Kevesebb szöveg több vizualizáció. Mondjuk például a térképen is lehetne, ha kiválasztom az országot, akkor mutassa a távolságot vagy valami ilyen. De kevesebb szöveg legyen. Az overview -ben nem akarok oszlop diagramot látni és kevesebb szöveget. Legyél kreatív például fordulónként hogyan alakultak a góllövések számai, ilyenek."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Explore a team's journey on the venue map (Priority: P1)

A visitor selects a country in Venues and sees where its national team played, how consecutive known venues relate geographically, and the estimated distances between them.

**Why this priority**: Relocating and improving travel insights is the central requested change and makes distance meaningful in its geographic context.

**Independent Test**: Select a country with at least three completed matches at known locations. Compare the mapped sequence, leg distances, and total with its existing journey data.

**Acceptance Scenarios**:

1. **Given** a country has an ordered journey with at least two known venue locations, **When** the visitor selects it in Venues, **Then** the map visually identifies its stops and consecutive measurable legs, and the visitor can find each leg's distance and the estimated total in kilometers.
2. **Given** a different country is selected, **When** its journey is available, **Then** the map and distance values update to that country, with no remaining journey from the previous selection.
3. **Given** a location or the ordering of matches is unavailable, **When** the journey is displayed, **Then** affected legs are identified as unavailable, no connection is invented across them, and a known-leg total is labeled partial rather than complete.
4. **Given** a visitor cannot use the map visually, **When** they access journey details using a keyboard or assistive technology, **Then** the ordered stops, dates, leg distances or unavailable reasons, and total remain available without relying on color.
5. **Given** a visitor opens Overview, **When** they browse tournament and team results, **Then** the travel visualization and distances are no longer presented there and are available in Venues instead.

---

### User Story 2 - Discover how scoring changes by matchday (Priority: P1)

A visitor explores the progression of goals scored across matchdays in Overview through a visual trend instead of a text-heavy summary or bar chart.

**Why this priority**: Matchday scoring is the requested example of a richer and more creative tournament overview.

**Independent Test**: Select a tournament filter spanning several matchdays and compare the visible goal trend with the scores of the matching completed matches.

**Acceptance Scenarios**:

1. **Given** completed matches across multiple matchdays with known scores, **When** the visitor opens Overview, **Then** a non-bar visual shows goals scored per matchday in matchday order and lets the visitor identify the exact value for each matchday.
2. **Given** tournament filters are changed, **When** the view updates, **Then** the goal trend, completed-result breakdown, and tournament totals use the same matching records and exclude upcoming fixtures from completed-match metrics.
3. **Given** no completed matches match the selected filters, **When** the view updates, **Then** a concise empty state replaces the prior trend and counts.
4. **Given** a completed match lacks a score or matchday, **When** its data is summarized, **Then** unknown data is explicitly distinguished from zero and an unknown matchday is not placed at an invented position in the ordered trend.

---

### User Story 3 - Read a visual-first Overview without bar charts (Priority: P2)

A visitor reviews tournament outcomes and a team's home/away performance in an uncluttered Overview that prioritizes visuals and concise labels over explanatory paragraphs.

**Why this priority**: The user explicitly requested fewer words and no bar charts anywhere in Overview, while the existing analytics remain useful.

**Independent Test**: Inspect Overview at desktop and mobile sizes, select a team, apply both independent filter sets, and confirm the existing results remain available without any bar chart.

**Acceptance Scenarios**:

1. **Given** Overview contains tournament and team analyses, **When** the visitor views them, **Then** neither vertical, horizontal, grouped, nor stacked bar charts appear anywhere in Overview.
2. **Given** a team and its result filters are selected, **When** the visitor compares home and away results, **Then** the wins, draws, and losses for each role remain visually distinguishable and their exact counts are accessible.
3. **Given** the visitor explores completed-match outcomes, **When** they use tournament filters, **Then** home wins, draws, away wins, and unavailable outcomes remain available by matchday and in aggregate with the applicable totals.
4. **Given** a visitor wants more detail, **When** they choose to reveal the compact details, **Then** exact values and necessary caveats remain accessible without crowding the default visual presentation.

### Edge Cases

- Before a country is selected, Venues prompts for a selection and does not display a prior team's journey. Clearing the selection removes its journey while preserving venue browsing.
- Fewer than two completed matches, or no measurable leg, is unavailable rather than a zero-distance journey. Two successive venues with the same coordinates are a valid zero-distance leg, even when they are different stadiums.
- A missing or invalid location, or an ambiguous order, makes affected legs unavailable. Known legs may still be shown and summed; no path bridges an unknown stop or implies an invented order.
- Rapid country changes, failed loading, or navigation away must not leave a previous selection's map path, totals, or details presented as current.
- An unavailable map background does not prevent access to the journey's distances and venue history; loading and error states identify the affected information.
- A matchday with known 0-0 scores has zero goals; a match with one or both scores missing is excluded from known-goal sums and marked as incomplete. An unknown matchday is reported separately from ordered matchdays.
- A single matchday, a filter with no matching completed matches, or unavailable scores must not produce misleading lines, fabricated values, or stale data.
- Multiple matches in the same matchday, including matches from different groups when the filter permits them, contribute to that matchday's sum.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The experience MUST move team travel insights and distances from Overview to Venues and use the existing country selection there to choose the national team for travel analysis.
- **FR-002**: For a selected team, the venue map MUST show its ordered completed-match stops and distinguish every measurable consecutive leg geographically, with a way to identify each leg's distance and the total in kilometers. A zero-distance leg MUST remain identifiable even when both stops share coordinates.
- **FR-003**: The travel display MUST use the existing journey meaning: shortest surface distances between approximate host-city coordinates, with each leg and the sum of unrounded measurable legs displayed to one decimal place. It MUST identify the result as an estimate, not an actual route or exact stadium-to-stadium measurement.
- **FR-004**: The journey MUST cover all available completed matches independently of Overview's filters and MUST NOT infer travel before the first match, after the last match, or via unrecorded locations. Unknown locations or ambiguous order MUST NOT be bridged or treated as zero; the display MUST distinguish complete, partial, and unavailable totals.
- **FR-005**: The existing country-selection highlights, venue selection, venue match history, group-position insight, map controls, and page-versus-map scrolling behavior MUST remain usable alongside the travel visualization.
- **FR-006**: Overview MUST include a non-bar visualization of total goals scored per matchday across matching completed matches. Goals for a match are the sum of both recorded scores; exact matchday values MUST be available.
- **FR-007**: A completed match with either score unavailable MUST NOT contribute an assumed zero to the goal sum. Affected matchdays MUST indicate incomplete goal data; if no score pair is available, the goal value MUST be unavailable rather than zero. Matches with unknown matchday MUST be reported separately and excluded from the ordered trend.
- **FR-008**: Existing tournament league, group, matchday, and date filters MUST consistently govern goal trends, completed-result breakdowns, and tournament totals. Upcoming fixtures MUST NOT contribute to completed-match goals or results.
- **FR-009**: Overview MUST NOT contain vertical, horizontal, grouped, or stacked bar charts, including in the team home/away analysis. Alternative visualizations MUST preserve home/away wins, draws, losses, completed-result outcomes by matchday and overall, and existing tournament totals.
- **FR-010**: Overview and the relocated travel presentation MUST prioritize visuals, concise labels, and compact summaries over explanatory prose. Detailed values and explanations MAY be progressively disclosed, but essential selection, units, completeness, estimate caveats, errors, and empty states MUST remain apparent.
- **FR-011**: All values and states needed to understand travel, scoring, and results MUST have a keyboard-accessible, non-color-dependent text or tabular equivalent. Essential controls and selected state MUST be usable on desktop and mobile.
- **FR-012**: On selection or filter changes, loading, empty, incomplete, and failure states MUST be explicit; obsolete values MUST NOT be shown as belonging to the current selection. Travel details MUST remain available when the map background cannot load.
- **FR-013**: Other navigation areas and their existing functionality, including Player Comparison, MUST remain available. No change to source match records or to the meaning of existing analytics is implied by the redesign.

### Key Entities *(include if feature involves data)*

- **National team**: The country-selected team whose completed matches determine the travel journey and whose home/away results remain available in Overview.
- **Completed match**: A fixture with participants, a matchday when known, a date, scores when known, and a venue when known.
- **Journey stop and leg**: A completed-match venue and the relationship to the next ordered venue, with a measurable estimated distance or an unavailable reason.
- **Matchday goal summary**: The sum of known complete score pairs for matching completed matches, with a completeness indication and a separate unknown-matchday category.
- **Outcome summary**: Home wins, draws, away wins, and unavailable outcomes for matching completed matches, by matchday and overall.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For at least five reference team journeys, including shared coordinates, missing locations, and uncertain ordering, 100% of measurable displayed leg distances and totals match independently verified estimates to one decimal place; no unavailable leg is drawn as a known connection.
- **SC-002**: For a filtered reference set spanning at least three matchdays, 100% of displayed matchday goal values match the sum of known complete score pairs; incomplete scores and unknown matchdays are identified without inventing zeroes or ordering.
- **SC-003**: Across default, filtered, and selected-team states at desktop and mobile sizes, Overview contains zero bar charts while all existing team home/away counts and tournament outcome and total values remain obtainable.
- **SC-004**: In a comparison with the pre-change interface for the same selected team and unfiltered data, the combined default-visible explanatory prose in Overview and the travel area is reduced by at least 30%, without removing the estimate or completeness labels. Count explanatory paragraphs only; exclude headings, control labels, numerical values, error/empty states, and details hidden until requested.
- **SC-005**: In a usability check, at least 90% of participants can select a country in Venues, identify its total and one leg distance, and find the goals scored in a named matchday in Overview within two minutes. Record participant count and outcomes.
- **SC-006**: All journey legs, completeness states, matchday goals, and home/away outcome counts in a reference set are obtainable using keyboard-accessible text or tabular alternatives without relying on color; at least 80% of usability participants describe the default presentation as easy to scan.

## Assumptions

- The existing archive, approximate venue locations, journey distance rules, and country picker are authoritative; selecting a country means selecting its national team.
- Travel is the estimated direct surface distance between consecutive completed-match locations, not a reconstruction of actual travel. Map connections are visual links between known stops, not claimed real-world routes.
- The default state in Venues has no country selected; selecting a country reveals its journey. Existing Overview team-result selection and tournament filters remain independent from that country selection.
- A line or similarly non-bar visual is appropriate for the matchday goal trend; the exact visual design is left to planning as long as values and ordering are clear.
- The existing English-language interface is retained. Reduced visible text does not remove accessible alternatives or essential caveats; details may be collapsed initially.
- New external datasets, actual travel modes, future-match travel estimates, and redesigning Player Comparison are outside scope.
