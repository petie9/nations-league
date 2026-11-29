# Quickstart: Scatter Interaction Clarity

Prerequisites: Node 24, installed project dependencies, and Chrome/Chromium (`CHROME_PATH` if needed).

From the repository root:

```powershell
npm run build
node --test --test-concurrency=1 frontend\tests\performance\teamAttemptsGoalsBrowser.mjs
```

Verify desktop and 390px views: compare shared and individual markers and their legend; click blank space; focus markers with the keyboard; inspect shared and three closely spaced positions with mouse and touch. Each team must expose exact values without polygons, distant selection, or horizontal overflow. Existing empty, loading, failure, and navigation cases must pass.

See [presentation contract](./contracts/presentation.md) and [data model](./data-model.md).
