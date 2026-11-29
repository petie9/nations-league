# Research: Venue Results Charts and Simplified Filters

## Existing country selection and placement

**Decision**: Move the existing role-results presentation to Venues and drive it directly from the existing `createCountryPicker` selection callback.

**Rationale**: `venues.js` already receives a team object containing `teamId`, `teamName`, league and group and uses it to update venue highlights, travel, standings and group goals. The picker sends `null` when the selected input is edited or cleared. Reusing the same callback makes all these insights and the role charts follow one country selection without another list or selector.

**Alternatives considered**: Synchronize two independent selectors or leave a copy in Overview. Either creates duplicate selection state and conflicts with the requested move.

## Result component ownership and cleanup

**Decision**: Adapt the team-comparison view to expose selected-country updates and cleanup to its Venues owner; make the selection update synchronous from the picker's perspective and let result loading complete independently.

**Rationale**: The existing renderer owns a selector, a team-list request, filter state and request-version/active checks. Removing its selector and passing team changes into the same owned result lifecycle avoids duplicate state. Increment its request version even when the new selection is `null`, so an outstanding request cannot redraw an old country after clear or input editing. Call cleanup on view abort/navigation; retain existing independent error handling for travel and group goals.

**Alternatives considered**: Recreate the entire result view on every picker update. That risks losing applied filters and leaking charts or late responses. A shared global selection store adds unnecessary infrastructure to this local relationship.

## Overview data scope

**Decision**: Remove the overview-only form and embedded comparison and load overview data without filters.

**Rationale**: `overview.js` uses its standings lookup only for the overview form, while `getOverview()` accepts an empty filter set. The venue group-goal view independently requests a filtered overview for its selected group and must retain that behavior.

**Alternatives considered**: Hide the overview form while retaining its filtering state, or remove filtering from the common overview endpoint. The former risks invisible restrictions; the latter would break existing venue group insights and other callers.

## Group and matchday filters

**Decision**: Reuse `createMatchFilters` with `fields: ["group", "matchday"]`, with group options derived from the already-loaded Venues rankings, and keep applied state across team changes.

**Rationale**: Rankings include group names and the picker already depends on those rankings. The existing team-result endpoint accepts group and matchday independently, and `buildMatchFilter` matches the group name directly. A read-only check of the checked-in database found the same 14 distinct league/group pairs in standings and matches; e.g. `Group A1` identifies its league in this archive. Resetting result filters must not clear the picker or other venue insights.

**Alternatives considered**: Fetch a separate standings/team list or infer and submit league automatically. Neither is required by the existing data and both introduce duplicate requests or state. If future archives contain duplicate or mismatched group names, revisit the documented data assumption rather than silently merging groups.

## Counts, accessibility and edge states

**Decision**: Display each role's total and a visible semantic key listing wins, draws, losses and unknown next to its chart, including zeros. Present those values for empty and all-unknown states even when no chart is drawn.

**Rationale**: `createTeamComparisonModel` already computes unknown as total minus classified results and distinguishes ready, empty and unavailable roles. A canvas legend or tooltip alone does not provide total, zero counts, and reliable assistive-technology access. The current chart description points to the table being removed. `renderChart` clears its description container when data tables are disabled, so persistent count content must use a separate container or be populated after rendering.

**Alternatives considered**: Retain a separate results table, or rely on color, segment size or pointer-only tooltips. These do not satisfy the requested combined presentation and accessibility.

## Verification strategy

**Decision**: Use the existing Node and browser test infrastructure, adapting tests that refer to removed controls/table and adding integration tests for the shared picker and result lifecycle.

**Rationale**: `overviewVisualBrowser.mjs`, `goalsTrendBrowser.mjs`, `combinedAnalyticsBrowser.mjs`, and `dashboardBrowserPerformance.mjs` assume the overview form or result table. `teamComparisonResultsBrowser.mjs` expects adjacent role counts but currently looks for the comparison in Overview. `venueGroupGoalsBrowser.mjs` already demonstrates selection, clearing and delayed-response checks for existing venue insights. Keep useful independent assertions and update changed UI assumptions rather than deleting coverage. `calendarHeatmapBrowser.mjs` also refers to the removed form and should be adapted if that separate scenario is maintained or run.

**Alternatives considered**: Only test model calculations, or drop outdated browser checks. Neither verifies the one-picker interaction, stale results, actual chart accessibility or responsive layout.
