# Quickstart: Team Shot Efficiency

Prerequisites: Node 24, installed project dependencies, and Chrome/Chromium (`CHROME_PATH` if needed).

```powershell
node --test frontend\tests\overview.test.js
npm run build
node --test --test-concurrency=1 frontend\tests\performance\teamAttemptsGoalsBrowser.mjs
```

Inspect the chart at desktop and 390px. Check the visible formula and inspect points using mouse, keyboard and touch. Check zero attempts, zero goals, more goals than attempts, shared and nearby teams, dismissal, and existing error/empty states. See the [presentation contract](./contracts/presentation.md) and [data model](./data-model.md).
