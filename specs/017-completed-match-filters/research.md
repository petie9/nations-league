# Research: Completed-Match Result Filters

## Completed-match choice source

**Decision**: Add a team-scoped, unfiltered endpoint returning distinct completed-match group/matchday pairs, including nullable values.

**Rationale**: The existing team results endpoint returns aggregates rather than group/matchday relationships. Standings include groups without proving completed participation. The match-list repository is paginated, so a single page could silently omit valid future choices. Distinct pairs cover both roles and preserve the group-to-matchday association with one bounded-by-data request.

**Alternatives considered**: Fetching standings groups would admit unplayed groups; filtering separate lists cannot prove a particular combination; fetching only the first match page is incomplete; changing the existing results payload could affect existing callers.

## Scope and missing values

**Decision**: Use finished matches for the selected team in either role, regardless of score availability. Retain null group and matchday in facets but never offer null as a specific choice. A nonempty facet list, even `[null, null]`, establishes that completed matches exist.

**Rationale**: This matches role-result eligibility and preserves missing-data semantics: unrestricted results still include those matches, and a missing score does not make a finished match upcoming.

**Alternatives considered**: Restricting facets to classified results loses completed matches; dropping all-null pairs confuses existing matches with none.

## Dependent controls and applied state

**Decision**: Load facets once per selected country, derive matchdays from the draft group, use native select controls for valid options, and validate on submission. Keep applied scope separately visible when draft differs. On a new country, reconcile retained applied group first and then matchday, and announce any resets.

**Rationale**: This avoids a network request on every draft group change, blocks arbitrary matchdays, and preserves explicit Apply semantics while preventing invalid combinations after a country switch.

**Alternatives considered**: Free numeric input permits nonexistent matchdays; auto-applying changes conflicts with the existing Apply action; silently retaining an invalid scope conflicts with the new spec.

## Race safety and failures

**Decision**: Clear old outputs and disable stale specific choices immediately. Version facet and result requests independently, invalidate both on selection/clear/disposal, and only request results after successful facet validation for the current country. A failed facet request is visible and must not affect other venue insights.

**Rationale**: The existing result component already uses a generation counter; extending this approach prevents late responses or queued reset callbacks from exposing another country's choices or results.

**Alternatives considered**: Trusting response arrival order or keeping old controls enabled would permit stale selections. Treating a failed request as an empty match set would conceal an error.

## Validation strategy

**Decision**: Combine targeted backend and model tests with existing real-browser tests and fixtures, including explicit null-score/null-dimension records inserted into the test database.

**Rationale**: The archive importer requires finished match scores even though the database permits missing scores; controlled database fixtures are therefore needed to exercise the specified unknown-result edge case. Existing browser tests using arbitrary matchday `99` or unrelated groups must be adapted to valid fixture choices while retaining their isolation and race assertions.

**Alternatives considered**: Relying solely on the current archive cannot establish missing-data and cross-group cases; deleting incompatible regression assertions would weaken coverage.
