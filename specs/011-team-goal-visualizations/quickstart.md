# Quickstart: Team Goal Visualizations

## Prerequisites

- Node.js 24 and npm, as required by the root `package.json`.
- The repository's normal frontend browser-test setup.

From the project root, install dependencies, configure the local environment,
and import the archive before starting the API:

```powershell
npm install
Copy-Item .env.example .env
npm run data:import
```

`.env` is optional when using the checked-in defaults. Re-import after
changing the source archive.

Start the API and frontend in separate terminals:

```powershell
npm run dev:api
```

```powershell
npm run dev:web
```

Open the Vite URL printed by the frontend command and select Overview.

## Focused validation

After implementing the feature, run the focused service, API, and view-model
tests from the repository root:

```powershell
node --test backend\tests\unit\overviewService.test.js backend\tests\integration\overview.test.js frontend\tests\overview.test.js frontend\tests\team-goal-visualizations.test.js
```

Run the browser regression, which is already included in the existing
`test:performance` script:

```powershell
npm run test:performance
```

Run the complete test suite and production build:

```powershell
npm test
npm run build
```

## End-to-end scenarios

1. Start the API and frontend with the repository's standard development
   commands. Open Overview without filters.
2. Confirm the Voronoi view shows individual countries, not league regions;
   compare each positive cell's label and relative area to the API's
   `teamGoals` values. Confirm zero-goal participating teams appear in the
   accessible table and not as positive-area cells.
3. Confirm the streamgraph has ascending numbered matchdays and one country
   layer per team. Hover or keyboard-focus a layer for its exact values, then
   compare every row in the accessible table with `teamGoalsByMatchday`.
4. Apply league, matchday, and date filters. Confirm both charts and their
   tables update together and retain only eligible completed matches.
5. Confirm the table's Unknown matchday column discloses those goals without
   plotting them as a numbered X-axis category. Confirm upcoming and
   incompletely scored matches do not contribute.
6. Apply a filter with no eligible scored matches. Confirm the empty state
   replaces both charts and no prior data remains visible.
7. Repeat at desktop and mobile browser-test viewport sizes. Verify keyboard
   access to chart details/data, no horizontal page overflow, and that the
   Tournament totals section remains absent.
