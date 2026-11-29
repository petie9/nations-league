# Quickstart: Venue Group Goal Trends

## Prerequisites

- Node.js 24 and npm.
- The repository's normal browser-test setup for the Playwright regressions.

From the repository root, install dependencies, configure the local
environment if needed, and import the checked-in archive:

```powershell
npm install
Copy-Item .env.example .env
npm run data:import
```

`.env` is optional when using the checked-in defaults. Start the API and
frontend in separate terminals:

```powershell
npm run dev:api
```

```powershell
npm run dev:web
```

Open the printed Vite URL and use Overview and Venues.

## Focused validation

Run the relevant unit and API integration tests from the repository root:

```powershell
node --test backend\tests\integration\overview.test.js frontend\tests\team-goal-visualizations.test.js
```

Run the browser regressions for Overview cleanup and group-scoped Venues
selection:

```powershell
node --test --test-concurrency=1 frontend\tests\performance\overviewVisualBrowser.mjs frontend\tests\performance\venueGroupGoalsBrowser.mjs
```

Run the complete browser/performance suite, full tests, and production build:

```powershell
npm run test:performance
npm test
npm run build
```

## End-to-end scenarios

1. Open Overview. Confirm the team-goal distribution remains, but the
   Country/Goals table, Country/Matchday table, and Goals across matchdays
   chart are absent. Verify unrelated Overview charts and filters still work.
2. Open Venues and select a country. Confirm the heading names that country's
   competition and group, and the streamgraph includes only the teams from
   that group.
3. Compare each layer's numbered matchday details with the selected group's
   `teamGoalsByMatchday` values. Confirm matchdays are ascending, incomplete
   scores are excluded, missing team/matchday values are zero, and unknown
   matchday goals are disclosed but not plotted.
4. Select a country from another group. Confirm the chart changes to only the
   new group and no earlier group layer or value remains. Clear the selection
   and confirm the chart returns to its selection prompt.
5. Test a group with no numbered scored data and a failed request. Confirm the
   empty or error state is visible and no stale chart remains.
6. Repeat at desktop and mobile widths. Confirm the chart and its legend
   remain readable without horizontal page overflow.
