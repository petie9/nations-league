# Research: Venue Journey Display and Consistency

## Existing journey rendering

**Decision**: Keep the existing REST response and use its `blocks` and `legs` for both the map and From-To table. Change only the journey overlay's marker presentation and the Journey Details contents.

**Evidence**:

- `backend/src/services/teamTravelService.js` creates a leg between each adjacent ordered block. It retains a known leg when both venue coordinates are valid, even when the coordinates are equal; that leg's distance is `0`.
- `frontend/src/views/venues.js` renders journey markers with `blockIndex + 1` as their visible text (or `?` for unordered stops).
- `frontend/src/components/teamTravel.js` creates the From-To table from every `model.legs` entry and separately renders `model.blocks` as an ordered list. The details are inside a collapsed `<details>` element by default.
- The ordinary venue markers are managed separately from the journey overlay and must remain unchanged.

**Rationale**: This directly addresses the duplicate presentation without changing match selection, ordering, location data, or distance calculations. It also avoids introducing disagreement between a newly derived route and the existing API journey.

**Alternatives considered**: Changing the service or endpoint could hide or alter currently valid data and would not solve the numbered UI. Recalculating distances in the browser would duplicate the authoritative calculation.

## Supplied route verification and reported discrepancy

**Decision**: Treat the current backend journey as authoritative and add a UI regression for the two supplied examples. Preserve the final repeated Trnava leg as a displayed `0.0 km` row.

**Evidence from read-only inspection of `data/nations-league.sqlite` through the existing `getTeamTravel` service**:

- **Ukraine** has four ordered stops: match `2048012` at Puskás Aréna, `2047991` at Boris Paichadze National Stadium, `2047959` at Štadión Antona Malatinského, and `2047932` at the same Trnava venue.
- The service returns all three legs: `2128.9 km`, `2250.4 km`, and `0.0 km`. The final two stops have identical approximate-city coordinates `(48.3774, 17.5872)`.
- **Hungary** has the four stops and three distances shown in the request: Puskás Aréna → Windsor Park `1902.4 km`, Windsor Park → Puskás Aréna `1902.4 km`, and Puskás Aréna → Trnava `145.9 km`.
- Existing frontend code creates a separate numbered marker for each visit at the same coordinates. Those markers occupy the same map point and visually overlap. The current service response does not omit the final Ukraine leg; the component builds its table from that leg list and formats its distance as `0.0 km`.

**Rationale**: This distinguishes an actual data/calculation failure from a map display that conceals repeated visits at one location. The acceptance check must ensure the repeated visit remains in the From-To table even though the map marker no longer carries an ordinal.

**Alternatives considered**: Do not invent a nonzero distance, offset a marker to imply a different location, or omit one of two same-coordinate visits. The table remains the authoritative chronological record of individual visits and legs.

## Compatibility, accessibility, and validation

**Decision**: Retain the accessible From-To table, selected-leg controls, total/completeness summary, unavailable labels, map lifecycle, and existing venue interactions. Keep the current API response shape.

**Rationale**: Removing map ordinals and the redundant stop list is a presentation-only change. The remaining table already identifies each leg by its From and To venue/date/match labels and gives the exact distance or unavailable reason.

**Alternatives considered**: Removing all leg numbering would also change the selected-leg control behavior, which is not requested. Adding new API fields or database columns is unnecessary.

## Technology choices and scope

The repository already uses Node.js 24, vanilla JavaScript ES modules, Vite, Leaflet, Express, SQLite, `node:test`, and Playwright Core. These are retained. The user's image filesystem, thumbnail, and EXIF notes concern a separate application domain and are not part of this venue-journey change. No external technology research or dependency is required.
