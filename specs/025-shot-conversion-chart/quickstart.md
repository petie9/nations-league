# Quickstart: Shot Conversion Chart

Prerequisites: Node 24, project dependencies, and Chrome/Chromium (`CHROME_PATH` if needed).

```powershell
node --test frontend\tests\overview.test.js
npm run build
node --test --test-concurrency=1 frontend\tests\performance\teamAttemptsGoalsBrowser.mjs
```

Inspect the diagram beside the scatter at desktop and stacked at 390px. Compare named percentages and bar lengths, scroll with keyboard and touch, and verify zero attempts, zero goals, values above 100%, ties, errors and existing scatter interactions. See the [presentation contract](./contracts/presentation.md).
