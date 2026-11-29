# Data Model: Stadium Popup Selection

- **Stadium**: Existing `venueId`, name, city, country, group codes, outcome counts, and approximate coordinates. Multiple stadiums can share coordinates without sharing identity.
- **Selection**: One `venueId` selected by marker or list, driving the popup and completed match history. A newer selection supersedes pending older requests.
- **History state**: Loading transitions to the selected stadium's match list, empty state, or error. Stale responses and navigation must not replace the current state.

No persisted data, schema, or API response changes are required.
