# Validation: Scatter Clarity and Layout

Prerequisites: Node 24, installed packages, archive data, Chrome/Chromium.

From the repository root:

```powershell
npm run build
node --test --test-concurrency=1 frontend\tests\performance\teamAttemptsGoalsBrowser.mjs frontend\tests\performance\venueResultsBrowser.mjs frontend\tests\performance\overviewVisualBrowser.mjs
```

In Overview, inspect the final panel and its legend, compare single and shared positions, and inspect exact values using pointer, keyboard and touch at desktop and 390px. In Venues, select and clear a country and verify the specified sentences stay absent while results and operational statuses remain. See [presentation contract](./contracts/presentation.md) and [data model](./data-model.md).
