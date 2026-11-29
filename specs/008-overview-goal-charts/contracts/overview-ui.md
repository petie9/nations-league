# Overview UI Contract: Goal Charts

## Team goal distribution

- Add an Overview chart titled **Goals by team**.
- Use a treemap with league groups and team leaves; rectangle area represents
  the team's filtered goals-scored total.
- Distinguish league groups by color and readable group labels. Team identity
  and its count must not depend on color or tile size alone.
- Include a readable table with every team appearing in an eligible match,
  including zero-goal teams. A zero-goal team need not have visible tile area.
- A chart tooltip or tile label may provide additional context but does not
  replace the data table.

## Goals by matchday

- Keep the title **Goals by matchday** and show one stacked vertical column per
  matchday.
- The lower/first segment represents **Home goals** in blue; the stacked
  segment represents **Away goals** in green. The legend and accessible table
  identify each series in text.
- Use a zero-based vertical axis titled **Goals** and a horizontal axis of
  matchday labels.
- Add **Unknown matchday** when that bucket has at least one complete score
  pair. Keep the same category in the accessible values.
- Keep an accessible values table containing matchday, home goals, and away
  goals.

## Shared states and interactions

- Both charts use the Overview league, group, matchday, and date filters and
  update together.
- Omit upcoming fixtures. Exclude completed matches with either score missing
  and show a concise English note that incomplete scores are excluded.
- Do not show unavailable totals as zero. Preserve valid 0 values, including a
  0–0 match, and disclose zero-goal teams in the table.
- Show clear no-results states for empty filters. Clear previous values while
  loading and on errors; do not leave stale chart instances after navigating
  away.
- Existing result chart, tournament totals, and independent team-analysis
  filters remain unchanged.
- Layout remains readable at desktop and mobile widths; no horizontal page
  overflow is introduced.
