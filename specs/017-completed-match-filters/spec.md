# Feature Specification: Completed-Match Result Filters

**Feature Branch**: `palinew` (existing branch; no branch created)

**Created**: 2026-11-29

**Status**: Draft

**Input**: User description: "## Home and away results -n belül a filtereknél csak azokat lehessen kiválasztani, ahol ténylegesen volt lejátszott meccs. A napok közül is csak azokat."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Select groups with completed matches (Priority: P1)

A visitor selects a country in Venues and filters its home and away results using only groups in which that country actually played a completed match.

**Why this priority**: Irrelevant groups make it easy to select a scope with no matches for the chosen country.

**Independent Test**: Select a country with completed matches in a known group and other groups without such matches. Compare the available groups against that country's completed matches, then apply an available group and check both role results.

**Acceptance Scenarios**:

1. **Given** a country is selected, **When** its result filters are ready, **Then** the group choices contain exactly the named groups with at least one completed match involving that country, plus All groups.
2. **Given** a group has only upcoming matches for that country, **When** the group choices are shown, **Then** that group is not selectable solely because of those upcoming matches.
3. **Given** the visitor applies an available group, **When** results finish loading, **Then** both roles show only that country's completed matches in that group, subject to the applied matchday.
4. **Given** All groups is selected, **When** results are applied, **Then** no group restriction is imposed.

---

### User Story 2 - Select matchdays with completed matches (Priority: P1)

A visitor chooses a matchday only when the selected country actually played a completed match on that matchday within the currently chosen group scope.

**Why this priority**: Restricting both filters prevents selecting an unplayed group and matchday combination.

**Independent Test**: Select a country and group with completed matches on a known subset of matchdays. Compare available matchdays with those matches, change groups, and apply an available matchday.

**Acceptance Scenarios**:

1. **Given** a named group is chosen in the filter controls, **When** matchday choices are shown, **Then** they contain exactly the known matchdays on which the selected country played a completed match in that group, plus All matchdays.
2. **Given** All groups is chosen, **When** matchday choices are shown, **Then** they contain exactly the known matchdays on which the selected country played a completed match in any group, plus All matchdays.
3. **Given** a matchday is not available in the chosen group scope, **When** the visitor uses the matchday control, **Then** that matchday cannot be selected or submitted as a specific matchday.
4. **Given** an available group and matchday are applied, **When** results finish loading, **Then** both roles show the selected country's completed matches in that scope; an individual role may correctly have no matches.
5. **Given** an unsubmitted group choice changes and makes the draft matchday unavailable, **When** the matchday choices refresh, **Then** the draft matchday returns to All matchdays; the applied results remain unchanged until Apply is used.

---

### User Story 3 - Keep filter choices consistent when the country changes (Priority: P2)

A visitor changes or clears the country and sees only choices and results appropriate to the current country, without losing still-valid applied filters unnecessarily.

**Why this priority**: Country changes must not leave the visitor with invalid choices or misleading results.

**Independent Test**: Apply group and matchday filters, switch between countries with overlapping and nonoverlapping completed-match scopes, and verify choices, applied scope, results, and the reset notice.

**Acceptance Scenarios**:

1. **Given** applied group and matchday choices are valid for a newly selected country, **When** the country changes, **Then** those choices remain applied and the results and choices update for the new country.
2. **Given** an applied group is unavailable for a newly selected country, **When** the country changes, **Then** the group resets to All groups, the applied matchday is retained only if available within that new scope, and the visitor is informed of the reset.
3. **Given** the applied group remains valid but its applied matchday is unavailable for a newly selected country, **When** the country changes, **Then** the group remains applied, the matchday resets to All matchdays, and the visitor is informed of the reset.
4. **Given** the country is cleared or edited so no country is selected, **When** the results area updates, **Then** previous country-specific choices and results are no longer presented as current and the visitor is prompted to select a country.
5. **Given** result filters are cleared, **When** the visitor remains on the same country, **Then** All groups and All matchdays apply without changing the country or other venue insights.

### Edge Cases

- If no country is selected, no specific group or matchday is selectable; the result area prompts for a country.
- If the selected country has no completed matches, offer only the unrestricted choices, explain that no completed matches are available, and show the existing role-specific empty states.
- A completed match with an unknown outcome still qualifies a group and known matchday; scheduled or otherwise unfinished matches do not.
- A completed match with an unknown group or matchday remains included in unrestricted results, but missing values do not become named group or numbered matchday choices.
- Duplicate matches for a group or matchday produce one choice per distinct value; numbered matchdays are ordered numerically.
- If filter choices cannot be loaded, show an understandable error, prevent applying unavailable or stale specific choices, and keep unrelated venue insights usable.
- During rapid country changes or filter-choice updates, outdated choices or results must not replace the current country's scope.
- Draft filter edits do not change applied results until Apply; if draft and applied choices differ, the applied scope remains identifiable.
- On a country change, unsubmitted draft edits are discarded and the controls reflect the retained or reset applied choices.
- Clearing or editing a country hides its choices and results, but retains the last applied scope for validation when another country is selected.
- Empty results for one venue role remain valid when the other role has completed matches in the selected scope.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Home and away results MUST use the existing Venues country selection to determine its available group and matchday choices.
- **FR-002**: Specific group choices MUST include every distinct named group with at least one completed match involving the selected country, and MUST exclude groups with no such match. All groups MUST remain available.
- **FR-003**: Specific matchday choices MUST include every distinct known matchday with at least one completed match involving the selected country within the group currently selected in the filter controls, and MUST exclude all other matchdays. All matchdays MUST remain available.
- **FR-004**: With All groups selected, matchday choices MUST be derived from the selected country's completed matches across all groups, including matches with an unknown group.
- **FR-005**: Visitors MUST be unable to select or submit a specific group or matchday outside the currently available choices, including by entering an arbitrary matchday.
- **FR-006**: Changing the draft group MUST refresh the matchday choices and reset an incompatible draft matchday to All matchdays. Draft changes MUST NOT alter the applied result scope until Apply; the applied scope MUST remain identifiable when it differs from the draft.
- **FR-007**: Applying valid choices MUST filter both role results by the selected country, group, and matchday, using completed matches only. All groups and All matchdays MUST impose no restriction on their respective dimension.
- **FR-008**: When the country changes, the system MUST discard unsubmitted draft edits and retain applied group and matchday choices if the combined scope is valid for the new country. If the group is invalid, it MUST reset to All groups before checking the matchday; if the matchday is then invalid, it MUST reset to All matchdays. The controls MUST reflect the resulting applied scope, and the visitor MUST be told which applied choices were reset.
- **FR-009**: Clearing or editing the country selection MUST remove previously presented country-specific choices and results. With no selected country, specific result-filter choices MUST NOT be selectable; the last applied scope MUST be retained for validation when another country is selected.
- **FR-010**: Clearing result filters MUST apply All groups and All matchdays without changing the selected country or affecting the venue map, journey, group charts, or Overview.
- **FR-011**: Completed matches with unknown results MUST qualify their known group and matchday. Completed matches with missing group or matchday values MUST remain included in unrestricted results, without inventing a specific choice for the missing value.
- **FR-012**: When no completed matches are available, the results area MUST communicate this and provide only unrestricted filter choices and the existing role-specific empty states.
- **FR-013**: Loading failures and changing selections MUST NOT expose stale choices or results as current. Failures MUST be explained without preventing use of unrelated venue insights.
- **FR-014**: Filter controls and choices MUST remain usable with keyboard and assistive technology and on desktop and narrow mobile screens without page-level horizontal overflow.

### Key Entities *(include if feature involves data)*

- **Selected country**: The national team chosen through the existing Venues country picker.
- **Completed match**: A finished match involving the selected country in either venue role, with a known or unknown group, matchday, and outcome.
- **Available filter choice**: A distinct known group or matchday supported by at least one eligible completed match in the relevant scope.
- **Applied and draft scope**: The country and result filters currently governing the charts, and the choices being edited before application.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For every tested selected country, the specific group choices exactly match its distinct named groups containing completed matches, with zero groups supported only by unfinished matches.
- **SC-002**: For every tested country and draft group scope, the specific matchday choices exactly match its distinct known completed-match matchdays in that scope; zero unplayed matchdays can be submitted.
- **SC-003**: For every tested valid applied scope, both role totals and outcome counts match the eligible completed matches, including unknown outcomes and empty individual roles.
- **SC-004**: In all tested country changes, valid applied filters are retained, invalid applied filters are reset as specified, and every reset is communicated.
- **SC-005**: In all tested loading failures and rapid selection changes, no stale country-specific choices or results are presented as current.
- **SC-006**: At desktop and narrow mobile widths, all affected controls are keyboard usable and accessible, with zero page-level horizontal overflow.

## Assumptions

- "Napok" refers to the existing matchday filter, not calendar dates.
- Availability is specific to the selected country and uses completed matches in either home or away role; the filter is shared by both roles.
- Matchday choices depend on the group currently selected in the controls, even before the visitor applies the draft.
- This feature supersedes the requirement in 016 to retain an applied filter that is invalid for a newly selected country; other existing result and venue behavior remains in scope for preservation.
- Existing completed-match data is authoritative; changing match data, unrelated views, and adding league or date filters are out of scope.
