# Research: Venue Group Goal Trends

## Decisions

### Resolve the group from the selected country

- **Decision**: Use the selected team's `leagueName` and `groupName` from the
  existing Venues country picker. Do not add a separate group selector.
- **Rationale**: The picker is populated from reconstructed group rankings;
  `getCountrySuggestions` already attaches both group fields to each team.
  Using the pair avoids ambiguity where a group code alone might not identify
  its competition.
- **Alternatives considered**:
  - Add a second group selector: rejected because the selected country already
    determines the group, and a second choice could contradict it.
  - Infer the group from venue matches: rejected because the country picker
    already has the authoritative tournament group context.
- **Sources**: [country picker](../../frontend/src/components/countryPicker.js),
  [group and country helpers](../../frontend/src/utils/standings.js),
  [Venues view](../../frontend/src/views/venues.js).

### Reuse existing group-filtered goal data

- **Decision**: Request the existing Overview data with both `league` and
  `group` set from the selected team, then use its `teamGoalsByMatchday`
  field. Do not add a route, response field, database query, or migration.
- **Rationale**: The Overview route already accepts league and group filters,
  and its team/matchday aggregate is restricted to completed matches with
  both scores present. It also returns null-matchday rows so omitted goals can
  be identified.
- **Alternatives considered**:
  - Add a dedicated group-goal endpoint: rejected because it would duplicate
    the existing filtered aggregate and its contract.
  - Query the database directly from the frontend: rejected because the
    current API already owns data filtering and error handling.
- **Sources**: [Overview service](../../backend/src/services/overviewService.js),
  [API routes](../../backend/src/api/routes/index.js),
  [OpenAPI contract](../001-nations-league-analytics/contracts/openapi.yaml).

### Seed chart series from the complete group roster

- **Decision**: Build the chart's team set from the selected group's roster in
  the rankings response, then merge goal rows by team ID and matchday. Fill
  missing numbered values with zero.
- **Rationale**: The goal aggregate only returns teams appearing in fully
  scored completed matches. The specification requires a layer for every team
  in the selected group, including teams that have no contributing score row.
- **Alternatives considered**:
  - Use only teams present in goal rows: rejected because it can omit group
    members when they have no eligible scored match.
  - Use standings position as the chart order: rejected because streamgraph
    layering is determined by the chart's stack ordering, not table rank.

### Retain the existing streamgraph method for group data

- **Decision**: Reuse the installed `d3-shape` stack with
  `stackOrderInsideOut` and `stackOffsetWiggle`, feeding only selected-group
  teams and numbered matchdays in ascending order.
- **Rationale**: D3 recommends inside-out ordering with the wiggle offset for
  streamgraphs. Filtering to one group does not invalidate the pairing, but
  the filtered values can change the layer order and baseline.
- **Alternatives considered**:
  - Add another chart library: rejected because the existing dependency
    already supports the required shape.
  - Preserve the order/baseline computed for all tournament teams: rejected
    because layers outside the selected group must not affect its display.
- **Constraints**: Stack output follows the input data order, so matchdays
  must be sorted before rendering. The documented stack API does not define a
  special single-matchday or all-zero fallback; the interface must not invent
  extra matchdays or imply a trend where no scored values exist.
- **Sources**: [D3 inside-out order](https://d3js.org/d3-shape/stack#stackOrderInsideOut),
  [D3 wiggle offset](https://d3js.org/d3-shape/stack#stackOffsetWiggle),
  [D3 stack data ordering](https://d3js.org/d3-shape/stack#_stack),
  [previous streamgraph research](../011-team-goal-visualizations/research.md).

### Remove data tables while retaining chart details

- **Decision**: Remove both requested data tables and the streamgraph from
  Overview; keep the team-goal distribution there. In Venues, expose country
  names and exact matchday values through the streamgraph's labels, legend,
  and pointer/keyboard details, not a replacement table.
- **Rationale**: This preserves the user's requested chart relocation and
  removes the two dense data tables without making color the sole means of
  identifying layers.
- **Alternatives considered**:
  - Move the matchday table with the chart: rejected because the request is
    specifically to remove both tables.
  - Remove the team-goal distribution chart: rejected because the request
    removes its table, not the chart itself.
- **Sources**: Feature scope and accessibility requirements in
  [spec.md](spec.md); current chart components in
  [teamGoalsVoronoi.js](../../frontend/src/components/teamGoalsVoronoi.js)
  and
  [teamGoalsStreamgraph.js](../../frontend/src/components/teamGoalsStreamgraph.js).

## Risks and mitigations

- A country change can leave an older request in flight. Use a request version
  and clear the previous chart before loading, following the existing
  [group-history chart](../../frontend/src/components/standingsHistoryChart.js).
- A selected group can have no scored numbered matchdays. Keep the group label,
  show an explicit no-trend state, and do not fall back to tournament-wide
  data.
- Unknown matchday rows cannot be placed chronologically. Exclude them from
  the plotted series and give a concise notice when their goals are present.
- Several teams can have identical or zero values. Keep team identity in the
  legend and layer details rather than relying on layer order or color.
