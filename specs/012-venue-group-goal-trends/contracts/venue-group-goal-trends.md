# UI Contract: Venue Group Goal Trends

## Scope

This contract describes the user-facing behavior for the Venues group goal
trend and the corresponding Overview cleanup. It adds no REST route or
response field. The existing
[Overview API contract](../../001-nations-league-analytics/contracts/openapi.yaml)
remains authoritative.

## Country selection

- The existing Venues country picker is the only group-selection control.
- A selected team provides its canonical `leagueName` and `groupName`.
- The trend is scoped by both values. A group code without its competition
  must not be used when it could be ambiguous.
- Before a country is selected, show a prompt to select one; never show a
  tournament-wide trend by default.
- Clearing or changing the selection removes the previous group's chart and
  details before presenting new values.

## Goal data

- Request the existing Overview data using the selected `leagueName` and
  `groupName`, without Overview-only matchday or date filters.
- Use `data.teamGoalsByMatchday` for matchday values and the selected group's
  roster from rankings for the complete set of teams.
- Include only completed matches with both scores known. The API row shape is
  defined by the existing `TeamGoalByMatchday` schema.
- Numbered matchdays appear in ascending order. Missing team/matchday
  combinations have a value of zero.
- Null-matchday rows are not plotted. If they contain goals, provide a concise
  notice that such goals were excluded; do not render a country-by-matchday
  table.

## Chart presentation

- Identify the selected competition and group in the chart heading.
- Show one distinguishable layer for each team in the selected group.
- Explain that band thickness represents goals and the offset vertical
  position does not represent that team's individual goal total.
- Provide team names in a visible legend and exact team/matchday values in
  pointer and keyboard-focus details.
- Do not use the removed data tables as legends or hidden alternatives.
- If only one numbered matchday is available, show only that matchday; do not
  invent surrounding periods.

## States and errors

| State | Required presentation |
|---|---|
| No selection | Prompt the visitor to select a country |
| Loading | Remove old values and identify the selected group being loaded |
| Ready | Show the selected group, its team layers, numbered matchdays, and exact layer details |
| No numbered scored data | Show an explicit empty/no-trend message for the selected group |
| Request error | Clear old values and show the error |
| Country cleared or view closed | Remove the chart and its details |

Responses started for an earlier country selection must not replace the state
of a newer selection.

## Overview behavior

- Remove the Country/Goals data table but keep the team-goal distribution
  chart and its country/goal identification.
- Remove the Country/Matchday data table and the Goals across matchdays chart
  from Overview.
- Keep unrelated Overview charts and filters unchanged.

## Responsive behavior

The chart, legend, axis labels, and state messages remain readable on mobile
and desktop layouts without page-level horizontal overflow.
