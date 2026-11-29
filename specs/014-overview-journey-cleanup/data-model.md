# Data Model: Overview and Journey Display Cleanup

## Existing data used

No persistent entities or relationships change. The feature reads the existing `matches` and `teams` data and changes only the scope of one response aggregate and the presentation of journey labels.

### Team goal total

Represents a team's goals across the full tournament archive.

| Attribute | Meaning | Constraint |
|---|---|---|
| `leagueName` | Competition grouping on the existing response row | Existing league name |
| `team.teamId` | Stable team identity | Existing positive team ID |
| `team.teamName` | Display name | Existing team name |
| `team.teamCode` | Short identifier | Existing team code |
| `goals` | Goals scored by the team in eligible matches | Non-negative integer |

Each completed match contributes to the total only when both scores are present. Overview filter selections do not narrow this total. The frontend continues to combine any league-grouped rows by `teamId` when building the chart. Other filtered Overview aggregates are unchanged.

### Journey stop and leg labels

Journey stops and legs are derived from existing match and venue data; they are not persisted as new entities.

| Attribute | Meaning | Display behavior |
|---|---|---|
| Match ID | Internal match identity | Retained for internal/map use; omitted from Journey details text |
| Kickoff date | Date of the stop | Preserved in the label |
| Venue name | Stadium or unavailable-venue text | Preserved in the label |
| City and country code | Available place details | Preserved in the label |
| Leg distance/status | Estimated distance or reason unavailable | Preserved in the table |
| Block ordering | Whether stop order is known | Existing unordered explanation is preserved |

The display change removes only the bracketed match ID suffix; it does not alter match records, stop ordering, route geometry, or unavailable-data states.
