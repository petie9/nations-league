# Feature Specification: Venue Results Charts and Simplified Filters

**Feature Branch**: `palinew` (existing branch; no branch created)

**Created**: 2026-11-29

**Status**: Draft

**Input**: User description: "a tournament filters tüntesd el innen. az nem kell. A Home and away results -on belül módosítsd a filtert: ligát ne kelljen kiválasztani, legyen elég a csoportot, mert a csoport nevében benne van a liga. dátumot ne kelljen kiválasztani. ## Completed match results by venue role belül a táblázatot olvaszd be valahogyan a diagramba. Ezeket a kör diagramokat tedd át a Venues -ba, szóval nem kell kétszer országot kiválasztani."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Select a country once in Venues (Priority: P1)

A visitor selects a country in Venues and sees that country's home and away completed-match result charts alongside its existing venue insights, without making another country selection.

**Why this priority**: Moving the charts to the existing country-selection workflow removes duplicate selection and keeps related country insights together.

**Independent Test**: Select a country in Venues and verify both result roles show that country's values; change and clear the country and confirm the charts follow the same selection as the other venue insights. Verify the charts and their separate team selector no longer appear in Overview.

**Acceptance Scenarios**:

1. **Given** no country is selected in Venues, **When** the visitor opens the results area, **Then** it prompts for a country rather than showing another country's charts.
2. **Given** the visitor selects a country using the existing Venues country picker, **When** results finish loading, **Then** both home and away results belong to that country, with no second country or national-team selector.
3. **Given** one country is selected, **When** the visitor selects another country, **Then** the charts update to the newly selected country and do not display the previous country's results as current.
4. **Given** a country is selected, **When** the visitor clears or edits that selection so no country is selected, **Then** its result charts and values are cleared and the prompt returns.
5. **Given** the charts have moved to Venues, **When** the visitor opens Overview, **Then** its separate Home and away results section and national-team selector are absent, while its other charts remain available.
6. **Given** a country is selected, **When** the visitor views the relocated results, **Then** existing venue highlights, journey information, and group charts remain available for the same selected country.

---

### User Story 2 - Filter home and away results without league or dates (Priority: P1)

A visitor narrows the selected country's home and away results by group and optionally by matchday, without separately choosing a league or dates.

**Why this priority**: Group names already identify the league, and removing unnecessary controls simplifies the results workflow.

**Independent Test**: Select a country in Venues, apply a group and optionally a matchday, and compare the results with eligible completed matches; verify league and date controls are absent.

**Acceptance Scenarios**:

1. **Given** the results area in Venues is available, **When** the visitor views its filters, **Then** group and matchday controls and apply/clear actions are available, but league and date controls are absent.
2. **Given** a country and group are selected, **When** the visitor applies the group filter without a league or dates, **Then** both roles contain only that country's completed matches in the selected group across all dates, further limited by matchday if selected.
3. **Given** All groups is selected, **When** filters are applied, **Then** results cover all groups across all dates, subject to the selected matchday. Clearing result filters removes both group and matchday restrictions without clearing the country.
4. **Given** group and matchday filters are applied, **When** the visitor changes the country, **Then** the same applied filters determine the new country's results; if they match no completed games, an empty state is shown.
5. **Given** result filters are changed, **When** results refresh, **Then** the selected country and the existing venue map, journey and group charts remain unaffected.

---

### User Story 3 - Read exact result counts with the charts (Priority: P1)

A visitor reads the totals and outcomes directly with the home and away circular charts instead of consulting a separate results table.

**Why this priority**: Keeping exact counts with each chart removes duplication while retaining the information needed for comparison.

**Independent Test**: Select a country with home and away results and compare each chart's displayed total and category counts with the underlying eligible matches; verify the separate results table is absent and all values are accessible.

**Acceptance Scenarios**:

1. **Given** a role has completed matches, **When** its chart is displayed, **Then** the chart or its immediate key identifies the role and shows the completed-match total and exact win, draw, loss, and unknown counts.
2. **Given** an outcome category has no matches, **When** the visitor reads the chart or its immediate key, **Then** the zero count is explicit.
3. **Given** venue-role results are displayed, **When** the visitor inspects the area, **Then** the separate Home and away completed match results table is absent and counts do not rely on color alone.
4. **Given** a visitor uses keyboard navigation or assistive technology, **When** they inspect the role results, **Then** both role identities and all exact counts are available without the removed table.

---

### User Story 4 - View the overview without tournament filters (Priority: P1)

A visitor sees overall tournament charts in Overview without an unnecessary Tournament filters section.

**Why this priority**: Removing the unwanted filter panel simplifies Overview and avoids hidden filtering.

**Independent Test**: Open Overview and verify that the Tournament filters heading and associated controls are absent while the remaining overview charts and summary show overall tournament data.

**Acceptance Scenarios**:

1. **Given** Overview is open, **When** the visitor scans the page, **Then** the Tournament filters heading and associated form and controls are absent.
2. **Given** tournament filters have been removed, **When** the visitor views the remaining Overview charts and summary, **Then** they use overall tournament data without filter selection.
3. **Given** a country or result filter is changed in Venues, **When** the visitor returns to Overview, **Then** the remaining Overview charts and summary still show overall tournament data.

### Edge Cases

- Before a country is selected, or after it is cleared or edited, show a selection prompt and no previously selected country's results.
- If an applied group is not the selected country's group, show role-specific empty results when no completed matches qualify; do not silently change the group.
- If a role has no completed matches in scope, show a clear role-specific empty state and zero counts without a misleading chart.
- If completed matches exist but none have classifiable outcomes, distinguish this from no matches and show the total and unknown count.
- If some outcomes are unknown, include them in the count and ensure outcome counts sum to the completed-match total.
- When a country or filter changes rapidly, late responses must not replace the results for the latest selection.
- On a result-loading error, show an understandable error and do not present previous results as current; other venue insights remain usable.
- On narrow screens, filters and chart information remain readable and usable without page-level horizontal overflow.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Overview MUST omit the Tournament filters heading, form, and associated controls; its remaining charts and summary MUST display overall tournament data.
- **FR-002**: The Home and away results section and its home and away circular result charts MUST move from Overview to Venues; Overview MUST NOT retain a duplicate of that section or its national-team selector.
- **FR-003**: The existing Venues country picker MUST determine the country shown by both relocated result charts and existing country-specific venue insights. No second country or national-team selector may be required or displayed for those charts.
- **FR-004**: With no selected country, the result area MUST prompt for a selection and MUST NOT show results for a previously selected country. Selecting, changing, editing, or clearing a country MUST update or clear result content consistently with the active selection.
- **FR-005**: The relocated results area MUST provide group and optional matchday filters with apply and clear actions. Group options MUST identify their leagues through the group names; no league or from-date/to-date controls may be shown or required.
- **FR-006**: Applying a group MUST limit both roles to the selected country's completed matches in that group across all dates, further restricted by matchday when selected. All groups means no group restriction.
- **FR-007**: Clearing result filters MUST restore all groups and matchdays without changing the selected country. Changing countries MUST retain the currently applied group and matchday filters, even if they yield no matching results.
- **FR-008**: Applying or clearing result filters MUST NOT change the selected country or filter the existing venue map, journey, or group charts. Venue selections and result filters MUST NOT change the overall data shown in Overview.
- **FR-009**: The separate Home and away completed match results table MUST be removed. Each role's chart or immediately associated labels or key MUST show its role, completed-match total, and exact counts for wins, draws, losses, and unknown results, including zeros.
- **FR-010**: Counts MUST match the selected country's eligible completed matches; the four outcome counts MUST sum to each role's completed-match total.
- **FR-011**: Role and result values MUST be understandable without relying on color alone and available to keyboard and assistive-technology users without the removed table.
- **FR-012**: Empty and unclassifiable-result states MUST distinguish no completed matches from completed matches with unknown results and MUST communicate the applicable totals and counts.
- **FR-013**: Country or filter changes, empty results, and errors MUST NOT leave stale result values presented as current; result-loading errors MUST be communicated without disabling unrelated venue insights.
- **FR-014**: Existing venue map, country picker, journey, group charts, and unrelated views MUST remain available; the affected views MUST remain usable on desktop and narrow screens without page-level horizontal overflow.

### Key Entities *(include if feature involves data)*

- **Selected country**: The national team chosen through the existing Venues country picker, shared by venue insights and both result roles.
- **Tournament group**: A named group that identifies its league and contains the relevant matches.
- **Completed match**: A finished match associated with a country, group, matchday, date, and home or away role; its outcome can be win, draw, loss, or unknown for the selected country.
- **Venue-role results**: The completed-match total and outcome counts for the selected country in either the home or away role under the applied result filters.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Selecting one country in Venues updates both role displays and the existing country-specific venue insights, with zero additional country selectors for those result charts.
- **SC-002**: Overview contains zero Tournament filters panels and zero Home and away results sections, while its remaining charts and summary show overall tournament data.
- **SC-003**: A visitor can filter a selected country's results with one group selection and one apply action, without selecting a league or dates.
- **SC-004**: For every tested country, group, and matchday combination, both role totals and all four outcome counts exactly match the eligible completed matches.
- **SC-005**: Both role displays communicate all five values, including zeros, without a separate results table or reliance on color alone; the same values are available to keyboard and assistive-technology users.
- **SC-006**: In a usability check, at least 90% of participants can select a country once and find its home and away win counts on their first attempt.
- **SC-007**: At desktop and narrow mobile widths, all affected controls and result values remain usable with no horizontal page overflow.

## Assumptions

- The Tournament filters section is the overview-wide filter panel, not the separate result filters. Removing it intentionally makes the remaining overview charts and summary unfiltered.
- Only the home and away circular result charts and their associated result controls move to Venues; the venue map's existing circular markers and other visualizations are unchanged.
- The Venues country picker has no default selected country; the relocated result area waits for the visitor's selection.
- Group names uniquely identify the relevant league and group in the available tournament data; All groups remains the default. Matchday filtering is retained because its removal was not requested.
- Integrating the table into the charts means presenting the same exact information on each chart or its immediate key, rather than introducing a replacement standalone table.
- Existing tournament and completed-match data remain the source of displayed totals. Data modification and filters in unrelated views are out of scope.
- This specification supersedes the overlapping requirements of `015-simplify-results-filters`, particularly its placement of Home and away results in Overview.
