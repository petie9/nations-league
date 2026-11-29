# Quickstart: Compact Scatter Details

Prerequisites: Node 24, project dependencies, and Chrome/Chromium (`CHROME_PATH` if needed).

```powershell
npm run build
node --test --test-concurrency=1 frontend\tests\performance\teamAttemptsGoalsBrowser.mjs
```

Inspect the chart at desktop and 390px: verify equal-sized dark-green shared points and removed text; hover, tap and keyboard-focus single, shared and extremely close points; dismiss details; check nonzero exclusions and loading/error/navigation states. See the [presentation contract](./contracts/presentation.md).
