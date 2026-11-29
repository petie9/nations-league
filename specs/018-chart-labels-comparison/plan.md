# Implementation Plan: Chart Labels and Player Comparison Highlights

**Branch**: `palinew` (actual current branch; setup identifies feature `018-chart-labels-comparison`) | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/018-chart-labels-comparison/spec.md`

## Summary

Place the four home/away outcome counts visibly inside the corresponding doughnut, retain accessible descriptions and no-chart states, and remove the separate visible list for rendered diagrams. Highlight the uniquely larger displayed numeric value in both player-comparison tables with pale green and a non-color indicator. Preserve all data, selectors, filters, charts, errors, and unrelated views.

## Technical Context

**Language/Version**: JavaScript ES modules, Node.js 24.

**Primary Dependencies**: Existing Chart.js 4, Vite 7 and Playwright Core; no new dependencies.

**Storage**: Existing in-memory view models backed by unchanged analytics data and APIs; no persistence or schema changes.

**Testing**: Node's built-in test runner for display-value and comparison models; existing Playwright Core browser fixture for real rendering, interaction, accessibility and geometry.

**Target Platform**: Current desktop and mobile browsers, including a 390px viewport.

**Project Type**: Existing frontend of a web analytics application.

**Performance Goals**: Preserve existing initial-render and filter latency checks; no new numerical performance target.

**Constraints**: Four always-visible exact role counts on each rendered doughnut, including zero; readable, non-overlapping labels; accessible role/country association; preserve empty/unknown-only states; compare displayed numeric precision rather than formatted strings; no stale results; no reliance on color alone.

**Scale/Scope**: Two result-role doughnuts and two tables for two selected players. No changes to other charts' default behavior or backend interfaces.

## Constitution Check

| Principle | Before research | After design |
|-----------|-----------------|--------------|
| I. Code Quality | PASS: retain existing view/model boundaries and use one comparison rule. | PASS: opt-in chart treatment and shared comparison logic avoid unrelated changes and duplication. |
| II. Testing | PASS: require focused numerical, lifecycle, visual and accessibility coverage. | PASS: cover rounded ties, missing values, zeros, all result states, resizing and both player tables. |
| III. Maintainability | PASS: no new dependency or storage. | PASS: keep result-specific overlay and player-specific highlights scoped to their views. |
| IV. Reliability | PASS: preserve filters, loading/error handling, and current data. | PASS: reuse request invalidation; clear overlays and highlights on reload, clear, failure and disposal. |

No constitutional exception or unresolved clarification is needed.

## Project Structure

### Documentation (this feature)

```text
specs/018-chart-labels-comparison/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   └── presentation.md
├── quickstart.md
└── tasks.md                      # produced by /speckit-tasks, not by planning
```

### Source Code (repository root)

```text
frontend/
├── src/components/chartFactory.js
├── src/views/team-comparison.js
├── src/views/player-comparison.js
├── src/utils/teamComparison.js
├── src/utils/playerComparison.js
├── src/styles/main.css
└── tests/
    ├── player-comparison.test.js
    ├── team-comparison.test.js
    └── performance/
        ├── teamComparisonResultsBrowser.mjs
        ├── combinedAnalyticsBrowser.mjs
        ├── venueResultsBrowser.mjs
        └── playerComparisonBrowser.mjs  # focused new browser test if no existing suitable file
README.md
package.json                         # register a new browser test in the existing browser suite if added
```

**Structure Decision**: Keep role result rendering inside the existing team comparison and use an explicitly opt-in doughnut layout/geometry hook if needed. Derive numerical comparison metadata in the existing player model and apply one scoped cell-highlighting behavior to both existing tables. Keep shared chart defaults and all backend contracts unchanged.

## Phase 0: Research

Resolved decisions and alternatives are in [research.md](./research.md). The existing doughnut occupies a 15rem-high Chart.js canvas with a title and legend; its actual centre is not necessarily the container centre. Existing player tables use two different displayed precisions, and the original table embeds formatted values and percentiles in the same cell.

## Phase 1: Design

1. **Doughnut labels**: For a `ready` role, render all four labeled counts, including zeros, inside the doughnut's central area as visible, non-interactive text. Make space for the text by sizing the doughnut and its cutout appropriately. Position the overlay from the actual rendered arc centre and inner radius, updating on chart layout/resize; do not assume the canvas centre when title or legend is present. Ensure labels fit without obscuring segments, overlapping one another, or clipping, including large counts and 390px viewport. Retain the match total; remove the separate visible count list only for rendered diagrams.
2. **Fallback and accessibility**: For `empty` and `unavailable` roles keep the distinct explanation and visible exact counts without fabricating a doughnut. Keep the canvas's country/role/count accessible description, and prevent duplicate announcements if the visual overlay is hidden from the accessibility tree. Clear overlay, accessible description, counts and chart together on loading, selection change, errors and cleanup.
3. **Numeric comparison**: Derive comparable numeric values using the same displayed rounding as each table: existing one-decimal percentile values and the original-value formatter's maximum two decimals. Preserve the existing formatting and guard `null`, `undefined`, nonnumeric and non-finite values before conversion; zero remains valid. Compare rounded numeric values, not localized display strings or percentile text appended to raw cells. If either is unavailable or the displayed numbers tie, select neither; otherwise select only the larger player.
4. **Scoped table decoration**: Apply the same greater-value selection to the player percentile table and raw table, using their respective model metadata and row identity rather than changing general chart tables. Use a scoped pale-green style with adequate text contrast, a visible non-color marker, and an accessible explanation on the winning cell. Do not alter displayed numbers or metric labels. Clear the decoration with the existing table lifecycle and request-version behavior.
5. **Verification and documentation**: Extend existing model and browser tests rather than deleting count or race assertions; update list-dependent selectors for the new presentation. Add a focused player browser test and include it in the existing browser suite. Verify exact labels, chart/overlay geometry, 390px overflow, accessible descriptions and non-color indicators, equal-after-rounding values, missing data, zero, both player tables and stale-response transitions. Update the README's directly related result and player-comparison descriptions.

Detailed state and invariants: [data-model.md](./data-model.md). Presentation contract: [presentation.md](./contracts/presentation.md). Executable checks: [quickstart.md](./quickstart.md).
