# Research: Overview and Journey Display Cleanup

## Decision 1: Keep the shared Overview filters, but make Goals by team totals independent

**Decision**: The shared filter panel remains available for the other Overview charts. The `teamGoals` totals always cover completed matches with both scores present across the full archive.

**Rationale**: `frontend/src/views/overview.js` uses one filter form to reload Overview data, and `backend/src/services/overviewService.js` currently applies those filters to the `teamGoals` aggregation. The chart model already merges rows by team ID, so returning the complete totals in the existing response is sufficient. This avoids an additional client request and does not change filtering for other fields.

**Alternatives considered**:

- Remove all tournament filters from Overview: rejected because the specification explicitly preserves their use for other Overview content.
- Make a separate request for an unfiltered team-goals dataset: rejected because the existing response can carry the full totals without duplicating requests.
- Leave the chart filtered but hide its controls: rejected because filter changes would still change the chart, contrary to the overall-distribution requirement.

## Decision 2: Remove match IDs only from journey presentation text

**Decision**: Omit `[match <number>]` from the display labels generated for journey stops and legs. Retain match IDs in the internal model.

**Rationale**: `frontend/src/utils/teamTravel.js` includes the ID in `blockLabel`, which feeds the Journey details table. The same utility separately includes `matchId` in `stops`, so removing the ID from the human-readable label does not require changing map identity or stop metadata.

**Alternatives considered**:

- Remove match IDs from the API or stored records: rejected because the request concerns only the Journey details table and the IDs may be used elsewhere.
- Remove the entire journey table or other route details: rejected because dates, venue names, locations, and distances remain useful and are explicitly in scope to preserve.

## Decision 3: Reuse the current application and API contract

**Decision**: Keep the existing Express, SQLite, Vite, and vanilla JavaScript architecture. Clarify the existing Overview response semantics in the OpenAPI contract; add no endpoint, migration, or dependency.

**Rationale**: The feature changes only the scope of one existing aggregate and the formatting of existing client-side journey labels. The existing Node test runner and Playwright browser tests cover the affected paths.

**Alternatives considered**:

- Add a new API route or database field: rejected because neither is needed for the requested behavior.
- Apply the unrelated photo-album and image-processing requirements pasted with the planning context: rejected because they do not describe the active Nations League feature and are outside the approved specification.
