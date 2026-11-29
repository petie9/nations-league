# Data Model: Completed-Match Result Filters

## Completed match

- Existing `matches` record: `status`, `home_team_id`, `away_team_id`, `group_name`, `matchday`, and scores.
- Eligible when `status = 'FINISHED'` and either team ID equals the selected team's ID. Scores and outcome classification do not affect eligibility.
- `group_name` may be null; `matchday` may be null or a positive integer. No schema or persisted data changes are required.

## Team result-filter facets

- A complete distinct set of `{ groupName: string | null, matchday: integer | null }` pairs derived from eligible matches.
- An empty set means no completed matches; a pair with both values null is still evidence of at least one match.
- Groups are distinct nonempty names. For a named draft group, selectable matchdays are distinct non-null matchdays in matching pairs. For All groups, selectable matchdays include non-null matchdays from every pair, including null-group pairs.
- Groups retain their full stored names; matchdays sort numerically. Unknown values never create a specific group or matchday choice.

## Result filter state

- **Country**: selected team identity or no selection, shared with the existing Venues picker.
- **Applied scope**: optional group and optional positive matchday governing result counts; absent means unrestricted. It remains privately retained during a null country selection.
- **Draft scope**: the values in the controls, independent of applied scope until Apply.
- **Facets state**: unselected, loading, ready (including an empty set), or error. Specific choices cannot be used in unselected, loading or error states.
- **Request versions**: independent monotonically invalidated facet and result generations; cleanup and country changes invalidate both.

## Transitions and invariants

1. Selecting a country clears old visible facets/results, discards unsubmitted draft, loads current facets, and checks that country is still current before using them.
2. Reconcile applied group against the new groups; if absent, reset to unrestricted. Then reconcile the applied matchday against matchdays for the resulting group; if absent, reset to unrestricted. Announce each reset, sync the draft controls, and load results.
3. Changing draft group recalculates matchdays and resets an incompatible draft matchday only; applied results remain intact. Applying validates both draft choices against the current facets and replaces applied scope. Explicitly identify applied scope if it differs from the draft.
4. Clearing result filters resets and applies both unrestricted choices without clearing the selected country. Clearing/editing the country removes visible current choices/results but retains the last applied scope for subsequent validation.
5. Failed facet loading is distinct from an empty set; report the error and do not submit stale specific choices. Late facet and result responses and queued callbacks must not affect the current selection or a disposed view.
6. Outcome totals and unknown counts remain calculated by the existing team-result model and endpoint. Group and matchday choices are shared across home and away, so one role may legitimately be empty.
