# Research: team travel and tournament insights

## Journey source and scope

**Decision**: Query the complete, unpaginated set of each team's finished matches with a left join to venues. Do not apply overview or team-result filters to the journey. Validate the selected team as the existing team-result service does.

**Rationale**: `matches` retains both teams, kickoff date/time, and nullable venue ID; the existing match listing is paginated and newest-first, so it cannot safely represent a complete journey. The existing city lookup has missing coordinates; retain those matches to avoid inventing bridges. The current archive contains 104 completed matches, all 54 teams appear, and three finished matches lack city-coordinate lookup entries.

**Alternatives considered**: Sum distances between filtered matches (would fabricate legs); use only mapped venues (would bridge unknown locations); infer travel from a home base (not supported by the archive).

## Distance and chronology

**Decision**: Use haversine great-circle distance on a mean-radius spherical Earth (6371.0088 km), validate coordinates, and sum unrounded distances. Use normalized UTC times when both are available, date-only ordering where a date uniquely establishes it, and stable ID ordering for equal known instants. Represent same-date missing-time groups and inconsistent date/time ordering as unordered blocks rather than guessing.

**Rationale**: The repository already normalizes provided timestamps to UTC and requires dates. A spherical estimate is reproducible and appropriate to approximate city coordinates; ordering by date string before UTC timestamps can be incorrect at date boundaries. A visible partial total is preferable to treating missing or ambiguous legs as zero.

**Alternatives considered**: Route or flight-distance APIs (external dependency and unsupported assumption); precise stadium geocoding (not present); sorting missing times by ID as though their time were known (misleading).

## Visualization and filters

**Decision**: Present a labeled, ordered journey timeline with distance-proportional leg segments and a detailed accessible table, including explicit unknown blocks and zero-length legs. Present matchday outcome counts as a multi-series line chart with overall outcome counts and a table. Add matchday buckets to the existing Overview response while retaining existing aggregates and filters.

**Rationale**: A journey timeline communicates both sequence and relative leg size, while a matchday breakdown is richer than the current three bars. Text alternatives retain all values for keyboard and assistive-technology users. Separate labeled tournament and team-result filters preserve current semantics and avoid turning travel into a filtered, potentially fictitious path.

**Alternatives considered**: A simple distance bar chart (loses route sequence); a map-only itinerary (less readable and dependent on map tiles); replacing existing aggregate fields (breaks consumers).

## Map interaction

**Decision**: Keep Leaflet's wheel-zoom handler and add a non-passive capture-phase wheel default-prevention handler scoped to the map host, without stopping propagation. Remove that handler during view cleanup. Validate events over map descendants and at zoom limits, and retain ordinary page scrolling outside the map.

**Rationale**: Leaflet normally stops wheel events received by its map handler, but some descendants stop bubbling before the handler receives them. Capture-phase default prevention reaches those descendants without disabling Leaflet's own event processing. Test actual wheel gestures because unit tests of a helper alone cannot establish page scroll behavior.

**Alternatives considered**: Globally disable page scrolling (breaks navigation); intercept and stop all wheel propagation (can prevent map zoom); rely solely on zoom bounds (does not prevent scroll leakage).

## Integration and verification

**Decision**: Mount the existing team comparison as a composable panel inside Overview and share its team selection with the travel panel; retain separate filter state and chart cleanup. Use existing Express, SQLite, Chart.js, Leaflet, Node test runner and Playwright Core without new packages.

**Rationale**: These patterns already exist in the repository. Existing navigation and performance checks explicitly expect four views and must be updated for the intentional consolidation, while unrelated player and venue behavior must stay unchanged.

**Alternatives considered**: Duplicate the team comparison logic inside Overview (maintenance risk); introduce a new UI or mapping library (unnecessary dependency); remove the original team analysis (violates preservation requirement).
