# Feature Specification: Nations League Analytics Dashboard

**Feature Branch**: Not created (this workspace is not a Git repository)

**Created**: 2026-11-26

**Updated**: 2026-11-26

**Status**: Draft

**Input**: Original request for an English-language Nations League analytics dashboard using `archive/`, revised by the user to remove the overview's three top KPI cards, add matchday standings history, reduce team analytics to a home/away W-D-L chart, replace the player browser with a two-player radar comparison, and remove the standalone Matches menu.

## Revision Scope

This revision supersedes the earlier broad team/player/match-explorer scope:

- The Overview MUST NOT show the top cards for completed matches, upcoming
  fixtures, or goals in completed matches.
- Standings MUST include a line chart of reconstructed team positions after
  each completed matchday.
- Teams MUST show only a grouped home/away wins-draws-losses column chart;
  other team metric cards, charts, and tables are removed.
- The old Players browser and category-specific views are replaced by a
  two-player comparison with a radar chart.
- The standalone Matches navigation item and match-explorer view are removed.
  Venue match history remains available within the Venues view.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Explore tournament performance and standings history (Priority: P1)

A football analyst explores tournament results and sees how each team's group
position changed after completed matchdays. The initial Overview does not lead
with the three completed/upcoming/goals KPI cards.

**Why this priority**: An accurate overview is the primary entry point and provides
useful value before a user selects an individual team, player, or venue.

**Independent Test**: Load the archived tournament data, confirm the Overview
does not show the three excluded KPI cards, then compare the standings
trajectory for a group with an independent cumulative calculation from
completed match results.

**Acceptance Scenarios**:

1. **Given** valid archive data, **When** the user opens Overview, **Then** the
   completed-match, upcoming-fixture, and completed-goal KPI cards are absent.
2. **Given** the user selects a league and group, **When** the standings view is
   shown, **Then** a line chart plots every team in that group by reconstructed
   rank after each matchday with completed results, with matchdays on the
   horizontal axis and rank on the vertical axis; first place is at the top.
3. **Given** completed and scheduled matches, **When** matchday ranks are
   calculated, **Then** only completed results through that matchday contribute;
   future fixtures do not affect a position.
4. **Given** two or more teams are tied on points, goal difference, and goals
   scored, **When** their reconstructed positions are ordered, **Then** team
   name provides a deterministic final tie-break and the chart is labeled as a
   reconstruction rather than an official historical table.

---

### User Story 2 - Find stadiums and venue matches (Priority: P1)

A user explores tournament venues on a map and selects a stadium to see the
matches played there, including opponents, score, date, and attendance when
available.

**Why this priority**: Venue location and match history are explicitly requested
and connect geographic exploration to useful match details.

**Independent Test**: Select each mapped venue and confirm its match list contains
the corresponding venue's source matches, without showing unrelated matches.

**Acceptance Scenarios**:

1. **Given** a match with venue and location fields, **When** the user views the
   map, **Then** the venue is represented and identified by stadium, city, and
   country.
2. **Given** the user selects a venue, **When** its details open, **Then** the
   user sees the matches associated with that stadium and their available
   opponents, results, dates, and attendance.
3. **Given** exact stadium coordinates are unavailable, **When** a venue is shown,
   **Then** a host-city location is used only if available and is clearly labeled
   as approximate.
4. **Given** venue or location data is missing, **When** the user explores the
   map, **Then** the affected match is not assigned a fabricated venue or
   location.

---

### User Story 3 - Compare team home and away results (Priority: P1)

A user selects a national team and compares only its completed home and away
wins, draws, and losses in one grouped column chart.

**Why this priority**: A focused W-D-L comparison is the specific team analysis
requested and can be calculated from the archived match results.

**Independent Test**: For a selected team, independently count completed home
and away wins, draws, and losses and compare each chart value with those counts.

**Acceptance Scenarios**:

1. **Given** a team with completed home and away matches, **When** the user opens
   its comparison, **Then** one grouped column chart shows home and away wins,
   draws, and losses.
2. **Given** a team has no matches in one venue category, **When** the user views
   the chart, **Then** the empty category is identified without implying a
   measured zero-performance rate, while the chart's accessible values remain
   available.
3. **Given** league, group, or matchday filters are active, **When** the user
   views the chart, **Then** only matching completed games contribute.
4. **Given** the team view is displayed, **When** the user inspects it, **Then**
   no other team analytics are shown apart from the W-D-L chart and its
   accessible values alternative.

---

### User Story 4 - Compare two players (Priority: P2)

A user selects two players and compares their available scoring, shooting,
passing, defensive, and goalkeeping statistics in a radar chart.

**Why this priority**: The archive provides consolidated player statistics and
the user requested a direct comparison rather than the previous player browser
and separate category charts.

**Independent Test**: Select two players, compare the radar dimensions and
underlying raw values with their `players_summary.csv` rows, and verify that
unavailable statistics are not presented as zero.

**Acceptance Scenarios**:

1. **Given** two players are selected, **When** the comparison is displayed,
   **Then** a radar chart compares source-backed metrics such as goals, assists,
   attempts, passes completed, tackles, and saves where available.
2. **Given** radar dimensions use different units and ranges, **When** values
   are plotted, **Then** each dimension uses a consistent 0–100 percentile
   scale over players with that statistic, while an accessible table or tooltip
   exposes the original source values.
3. **Given** a statistic is blank or not applicable for either player, **When**
   it is compared, **Then** the value is marked unavailable and is not plotted
   as zero.
4. **Given** country or position filters are used to find candidates, **When**
   the user selects the two players, **Then** each selector can be filtered
   independently and both players remain identifiable by name and available
   team/country context.
5. **Given** the archive contains only consolidated player totals, **When**
   players are compared, **Then** the dashboard does not invent per-match or
   home/away player statistics.

### Explicitly Removed from Navigation

- The standalone Matches menu and match-explorer page are removed. There is no
  separate match search, goal-trend, or attendance-trend view.
- The former Players browser and its individual category-view collection are
  removed and replaced by Player Comparison.
- Venue match history remains in the Venues view, including available teams,
  score, date, and attendance. It does not navigate to the removed Matches page.

### Edge Cases

- A source file is missing, empty, unreadable, or has missing required columns;
  the dashboard identifies the affected data and does not imply the dataset is
  complete.
- A metric is blank, non-numeric, or unavailable; it remains distinguishable
  from a real value of zero and is excluded from averages where appropriate.
- The same match appears in both the schedule and completed-match files; it is
  counted once in completed-match analytics.
- The same venue name is used in different cities or countries; those venues
  remain distinguishable by their location fields.
- A match lacks a stadium or city; it is not assigned a made-up map location
  or included in a venue's history solely by inference.
- A filter returns no matches or player candidates; the relevant view provides
  a clear no-results state and lets the user change or clear filters.
- A team has no home or away matches in the selected date or competition range;
  the missing category is identified without showing a fabricated rate.
- A match has no matchday or is not completed; it does not contribute to a
  matchday ranking point.
- Historical ranks reconstructed from match results can differ from official
  standings when the archive lacks a required official tie-break statistic; the
  visualization is labeled as reconstructed.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The dashboard MUST use the match, standings, team, and player data
  available in the project archive and MUST distinguish completed results from
  scheduled fixtures.
- **FR-002**: The dashboard MUST provide an English-language experience for all
  visible navigation, filters, chart titles, labels, units, help, status
  messages, errors, and empty states.
- **FR-003**: The Overview MUST NOT show top-level KPI cards for completed
  matches, upcoming fixtures, or goals in completed matches. Other relevant
  overview charts and data tables may remain.
- **FR-004**: The Standings view MUST show a line chart of reconstructed group
  positions after each group matchday with at least one completed result. Every
  team in the group MUST have a series, including teams with no completed
  matches yet. The horizontal axis MUST show matchday, the vertical axis MUST
  show position with first place at the top, and positions MUST use completed
  results through the end of that matchday. Reconstructed standings MUST award
  three points for a win and one for a draw, then order teams by points, goal
  difference, goals scored, and team name. Users MUST be able to filter the
  chart by available league and group fields.
- **FR-005**: The venue view MUST show map locations for matches with usable
  venue-location data and MUST let users inspect the matches associated with a
  selected venue.
- **FR-006**: Venue locations MUST distinguish known stadium locations from
  approximate host-city locations. The dashboard MUST NOT invent coordinates or
  imply greater location precision than the archive supports.
- **FR-007**: The Teams view MUST show only one grouped column chart of a
  selected team's completed home and away wins, draws, and losses, plus an
  accessible values alternative for that chart. It MUST NOT show the former
  team metrics or other charts/tables for goals, averages, points, or win rates.
- **FR-008**: Team W-D-L values MUST use consistent completed-match filters,
  MUST classify results consistently from the completed match records, and
  MUST be independently verifiable against source match rows.
- **FR-009**: The former player browser MUST be replaced by a Player Comparison
  view with two independent player selectors and a radar chart.
- **FR-010**: The radar chart MUST compare available source-backed player
  statistics, including goals, assists, attempts, completed passes, tackles,
  and saves when present. Heterogeneous metrics MUST be normalized to
  per-metric 0–100 percentiles; raw source values MUST remain inspectable.
- **FR-011**: Users MUST be able to filter each player selector by country and
  position when those fields are present in the archive.
- **FR-012**: The dashboard MUST NOT present player home-versus-away metrics
  unless the available source data attributes player performance to individual
  matches; the current archive's consolidated player totals MUST be identified
  as such.
- **FR-013**: The standalone Matches menu and match-explorer view MUST be
  removed. Venue match history MUST remain available in place and MUST NOT
  navigate to the removed view.
- **FR-014**: The dashboard MUST avoid double-counting completed matches or
  category-based player records when combining archive data.
- **FR-015**: Charts MUST identify their metric, unit, and applicable filters,
  and users MUST have a readable way to inspect the records or values
  represented in each visualization.
- **FR-016**: Missing, invalid, or unavailable data MUST be surfaced clearly.
  The dashboard MUST NOT silently substitute zero for missing values or
  fabricate match, player, or venue information.
- **FR-017**: The dashboard MUST show an understandable error or incomplete-data
  message when an archive source cannot be read or lacks fields required for a
  view; unaffected views MUST remain usable where possible.

### Key Entities *(include if feature involves data)*

- **Match**: A scheduled or completed tournament fixture, including its teams,
  score and result when complete, date, competition context, venue, and
  attendance when available.
- **Venue**: A stadium identified by its name and available city and country
  fields, with a location whose precision is stated.
- **Team**: A participating national team and its overall or match-derived
  performance measures.
- **Player**: A player associated with a team, country code, and position where
  available, with consolidated performance statistics.
- **Standing**: A team's source-provided final position, record, goals, and
  points within its league group.
- **Matchday rank**: A reconstructed group position after a matchday, calculated
  cumulatively from completed match results using points, goal difference,
  goals scored, and team name as tie-break criteria.
- **Filter**: A selected competition, date, team, venue, country, or position
  criterion that restricts the applicable results and visualizations.
- **Player comparison**: Two selected archive players and their comparable
  source-backed metrics, represented as per-metric percentiles with raw values
  available for inspection.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For the current archive snapshot, the dashboard accounts for all
  104 completed matches and all 156 fixture records in the full schedule
  (including those completed matches), without counting completed matches
  twice; any excluded or unreadable records are reported.
- **SC-002**: Every venue with usable stadium and location fields is represented
  on the venue map, and selecting it displays exactly the completed matches
  associated with that venue.
- **SC-003**: Every displayed matchday rank agrees with an independent
  cumulative calculation using the specified tie-break order, and upcoming
  fixtures do not affect any rank.
- **SC-004**: For every selected team, home and away W-D-L chart values agree
  with independent calculations from the matching completed-match records;
  no other team analytics are displayed.
- **SC-005**: A user can select any two archive players and compare available
  radar dimensions; displayed raw values agree with the source and unavailable
  metrics are not represented as zero.
- **SC-006**: The navigation contains Overview, Standings, Venues, Teams, and
  Player Comparison, with no standalone Matches menu or former Players browser.
- **SC-007**: Venue match history remains usable in place, all user-facing text
  is in English, and no chart presents missing data as a measured value of zero.

## Assumptions

- The application is an interactive analytics dashboard for people exploring
  the UEFA Nations League archive; account creation and editing source records
  are out of scope.
- The archive is the source of truth for this feature. The current snapshot
  describes the 2026/27 tournament, with 104 completed matches, 156 full-schedule
  fixture records, 54 teams, and 1,468 consolidated player records.
- Match-level records are used for matchday rank reconstruction, venue history,
  and team home-away W-D-L analysis. Consolidated player summaries are used for
  player comparison because the current archive does not attribute player
  statistics to individual matches.
- Player country is represented by the available country code and position by
  the available position field; the dashboard does not infer a player's
  citizenship beyond the data.
- The archive provides stadium name, host city, and country code, but no
  stadium latitude or longitude. The map may use a clearly labeled approximate
  host-city location where it can be reliably determined; precise stadium
  placement is not assumed.
- Blank statistics are unknown or unavailable unless the source explicitly
  records zero.
- `matches.csv` may contain both completed and scheduled fixtures; completed
  analytics use the completed match data and avoid duplicate counting.
- Historical standings are reconstructed after each matchday with completed
  results, using three points for a win and one for a draw, and sorting by
  points, goal difference, goals scored, then team name. All teams in the
  selected group are included at each plotted matchday; teams yet to play have
  zero completed matches and are ordered by the same tie-break rules.
  This deterministic reconstruction is not guaranteed to match every official
  historical tie-break when required source data is absent and MUST be labeled
  accordingly.
- Radar values use per-metric percentiles across players with a non-null value;
  tooltips and an accessible table expose the original counts/rates so that
  normalized values are not mistaken for raw statistics.
