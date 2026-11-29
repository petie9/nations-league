# Quickstart: Player Comparison Visualizations

## Prerequisites

- Install the project dependencies from the repository root with `npm install`.
- Use Node.js in the version range specified by `package.json`.
- Ensure the local SQLite data has been prepared using the existing project workflow.

## Automated Validation

Run the focused comparison and chart tests:

```powershell
node --test frontend/tests/player-comparison.test.js frontend/tests/chartFactory.test.js
```

Run the production build:

```powershell
npm run build
```

Run the full test suite when validating the complete feature:

```powershell
npm test
```

## Browser Validation

1. Start the API and frontend using the repository's existing `npm run dev:api` and `npm run dev:web` commands in separate terminals.
2. Open the dashboard and navigate to Player comparison.
3. Select two different players, including players with different totals and, where available, missing statistics.
4. Verify that the radar remains, six separate original-value comparisons appear, and the paired percentile chart compares all metrics on a 0–100 scale.
5. Verify the raw comparison table is not visible, zero remains distinct from unavailable data, and chart values remain available to assistive technology.
6. Repeat at a narrow viewport and check that all chart labels and values remain understandable.

## Expected Outcome

The comparison is chart-first and concise. Each raw metric is visually independent, percentiles are directly comparable on a shared scale, and missing values are never presented as zero.
