# CSV Data Cleaning Rules

This document defines how the analytics application reads and normalizes the
existing files in `archive/`. Cleaning is performed during import into the
generated SQLite database; the source CSVs remain unchanged. Preserve a clear
import report with accepted, rejected, and skipped-row counts.

## Profiled Source Findings

- `matches.csv`: 156 rows, 156 unique nonblank `match_id` values, 104
  `FINISHED` and 52 `UPCOMING`; no invalid date values found.
- `finished_matches.csv`: 104 rows with unique nonblank `match_id` values;
  these IDs overlap the completed fixtures in `matches.csv`.
- `teams_summary.csv`: 54 unique nonblank `team_id` values.
- `players_summary.csv`: 1,468 unique nonblank `player_id` values.
- `group_standings.csv`: 54 rows with unique
  `(league_name, group_name, team_id)` keys.
- `teams_latest.csv`: 432 unique `(team_id, source_stat_category)` rows.
- `players_latest.csv`: 11,752 rows, including eight rows with a blank
  `player_id` (one in each stat category). After removing those unidentifiable
  rows, the valid `(player_id, source_stat_category)` keys correspond to the
  1,468 consolidated players.
- Date and timestamp values in the profiled files parse as ISO date or ISO
  timestamp values. A few display strings have surrounding whitespace,
  including stadium names and player names.

## Identity and Primary Keys

- `match_id`, `team_id`, and `player_id` are required positive integer IDs.
  Trim whitespace, parse only mathematically integral numeric values, enforce
  the JavaScript safe-integer range, then persist canonical integer IDs.
  Equivalent source representations such as `123` and `123.0` must resolve to
  the same key.
- Reject and report a row with a missing, non-numeric, fractional, unsafe, or
  duplicate required ID. Do not invent a replacement ID.
- Use `(league_name, group_name, team_id)` as the standings key and
  `(team_id, source_stat_category)` or
  `(player_id, source_stat_category)` as the category-file key.
- Treat the eight blank-ID `players_latest.csv` rows as invalid/unidentifiable;
  exclude them from analytics and report their count. Do not attach their
  statistics to another player.
- `finished_matches.csv` deliberately overlaps `matches.csv`. Merge by
  normalized `match_id`, with completed records authoritative for scores,
  result, attendance, and final status; never count a match twice.
- Build a venue key from trimmed, case-normalized stadium name, city, and
  country code. Keep the trimmed original spelling for display. If a location
  component is missing, do not merge records solely on stadium name.

## Type Conversion

- Parse `kickoff_date` and `as_of_date` as strict `YYYY-MM-DD` dates. Parse
  `kickoff_time` and `scraped_at` as ISO timestamps, preserving UTC `Z` or
  explicitly normalizing offsets to UTC. Reject impossible dates; do not use
  locale-dependent date parsing.
- Parse IDs, matchday, scores, points, appearances, counts, attendance, and
  other integral measures as integers only when the source value is finite and
  whole.
- Parse percentage, speed, distance, and other fractional measures as finite
  numbers without rounding during import. Apply display rounding only in the
  UI.
- Convert an empty optional numeric field to SQL `NULL`. It is not equivalent
  to the measured value zero. Keep optional IDs such as a draw's
  `winner_team_id` null.
- Normalize enum values such as `status`, `result`, `position`, and
  `source_stat_category` against the known source values. Unknown values are
  reported and must not be silently mapped to a different category.

## Text and Category Normalization

- Read UTF-8 with BOM detection. Preserve Unicode names and accents; do not
  transliterate or discard non-ASCII characters.
- Trim leading and trailing whitespace for names, codes, category labels, and
  location fields. This fixes source values such as the leading space in
  `stadium_name` without changing internal spacing or the display spelling.
- Compare identifiers and category values using normalized keys, while
  retaining a cleaned source display value.
- Normalize country/team codes and categorical enum keys to uppercase when
  applicable. Do not infer a player's citizenship from a team name or country
  code.

## Missing, Invalid, and Duplicate Data

- Enforce required source columns before importing a file. A missing file,
  missing required header, or structurally invalid CSV fails the import with
  the file and column named.
- Keep optional source fields null and surface missing statistics in the UI;
  never replace missing goals, assists, coordinates, or attendance with zero.
- Reject invalid relationship rows, such as a match whose home or away team
  cannot be resolved, and report the source file, row number, and reason.
- Run the refresh in a SQLite transaction. If a required input fails
  validation, roll back the refresh and preserve the previous generated
  database. Never edit or delete the source archive.
- Treat repeated category rows as separate dimensions, not separate players.
  Use the consolidated summary files for primary player and team visualizations
  and do not add `*_latest.csv` values to summary totals. When the optional
  category files are present, validate their IDs, categories, and composite
  keys, report valid category rows as skipped and malformed/duplicate rows as
  rejected; these rows are not imported as additional entities.

## Validation and Tests

The importer must report input row counts, accepted unique entity counts,
skipped/rejected row counts, and duplicate-key counts. Tests must cover BOM
handling, `123`/`123.0` ID normalization, missing and duplicate keys, ISO date
and timestamp parsing, invalid dates, surrounding whitespace, enum
normalization, decimal measures, blank-versus-zero behavior, overlapping
finished-match upserts, category row identity, and transaction rollback.
