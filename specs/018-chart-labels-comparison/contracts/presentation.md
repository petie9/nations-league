# Presentation Contract: Result Labels and Player Highlights

## Home and away result roles

- A role with classified completed outcomes displays its wins, draws, losses and unknown labels and exact counts **inside its doughnut**, without hover; zero categories remain explicit. No separate visible outcome list appears below that rendered diagram.
- Its completed-match total remains visible. The doughnut's accessible description identifies the country and role and includes the total and four counts.
- Empty and unknown-only roles retain their distinct existing status messages, visible exact counts and accessible equivalent without a misleading classified chart.
- On resize, overlay labels remain within the hole and do not overlap one another, chart segments, title or legend; chart interaction remains possible.
- Country changes, filter application, clearing, errors and navigation cannot show prior-country or prior-scope labels as current.

## Player comparison tables

- Each table has one row per existing metric and two player cells. Compare the table's displayed percentiles in the percentile table and displayed original values in the original-statistics table.
- A unique larger finite displayed value receives a pale-green background, a visible non-color marker, and an accessible indication that it is greater. The metric labels and numeric values remain unchanged.
- Equal displayed numbers, including values equal only after display rounding, or an unavailable/nonnumeric value on either side yield no highlighted cell. Zero is a valid number.
- A changed, cleared or failed selection removes previous highlights. Do not change the selector, radar data, table ordering or unrelated chart tables.

## Responsive and assistive use

- At desktop and 390px widths, diagram labels and table cells must remain readable and within their relevant bounds without page-level horizontal overflow; table-local horizontal scrolling is allowed where already supported.
- The chart description and non-color greater-value indicators must be available without pointer hover or color recognition.

There are no new or changed network API contracts.
