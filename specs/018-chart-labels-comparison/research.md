# Research: Chart Labels and Player Comparison Highlights

## Count placement on a doughnut

**Decision**: Use a result-only, visible text overlay within the doughnut hole, containing all four labeled outcome counts. Align it with the rendered arc geometry and update its position and available bounds during layout and resize; increase the cutout and chart space as needed. Preserve the existing match total separately.

**Rationale**: Zero values have no visible arc, and small segments cannot reliably fit text. A centre overlay avoids depending on segment size while satisfying the request that all text appear on the chart. The existing chart includes title and legend, so centering relative to the whole canvas is not reliably correct. Ordinary text allows direct browser layout and accessibility checks.

**Alternatives considered**: Arc-only labels lose zeros and can overlap; hover tooltips are not persistently visible; leaving the existing list beneath the chart does not satisfy the requested placement. A global change to every Chart.js chart would affect unrelated views.

## Empty, unknown-only and accessibility states

**Decision**: Continue drawing a doughnut only for classified results. Show the existing explanatory status and visible exact counts for empty and unknown-only roles. For drawn charts keep the country, role, total and four counts in the accessible chart description; hide a duplicative purely visual overlay from assistive technology.

**Rationale**: An unknown-only or empty role must not acquire fabricated outcome segments. The existing chart description already carries the necessary role values; neither mouse hover nor color alone can be required.

**Alternatives considered**: A fake zero chart would misrepresent the data. A visual-only canvas label is not an accessible equivalent; duplicating both the overlay and identical chart description may produce redundant announcements.

## Compare what each table displays

**Decision**: Derive a numeric comparable value using the same rounding used to display the value in each table: the radar table's existing one-decimal percentile and the original table's two-decimal maximum raw-value formatter. Compare those numbers after explicitly validating availability and finiteness; equal displayed values produce no winner.

**Rationale**: Percentile and original values are different data, and raw cells include both in formatted text. Comparing unrounded values can highlight a cell even when the displayed values look equal; parsing localized or composite cell text is brittle. The original formatter's grouping and rounding, including negative values and half-rounding boundaries, must be respected by the comparison representation.

**Alternatives considered**: Comparing raw precision against visually equal values would confuse users. Treating unavailable as zero creates false winners. Comparing the percentile embedded in a raw-value cell ignores the primary statistic.

## Highlight presentation and lifecycle

**Decision**: Apply a pale-green background, a visible non-color marker and an accessible greater-value indication to the one winning cell, using shared player-view comparison metadata for both tables. Leave tied or unavailable rows unmarked and avoid labeling larger values as better.

**Rationale**: Color alone is inaccessible; two tables must use the same winner semantics without changing generic charts. Existing view request counters and clearing behavior should prevent stale highlights.

**Alternatives considered**: Background alone fails non-color accessibility; marking both tied values implies a unique greater value where none exists; changing the shared chart table globally risks unrelated views.

## Validation strategy

**Decision**: Combine focused model tests with existing real-browser fixtures and a focused player-comparison browser test. Measure actual overlay and chart geometry at desktop and 390px, verify exact labels and accessibility, and preserve the existing filter, count and race regression scenarios.

**Rationale**: Unit tests alone cannot establish visible placement, clipping or assistive semantics, while screenshots alone cannot prove numerical correctness or stale-state handling. The browser fixture serves the production build, so rebuild before testing.
