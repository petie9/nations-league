# Quickstart: Validate Venue Journey Display and Consistency

## Prerequisites

Use the repository's Node.js 24 environment and existing npm dependencies. Browser checks require Chrome or Chromium; set `CHROME_PATH` if it is not in a standard location. No package installation, database import, or persistent data change is needed for the automated checks.

## Automated checks

Run the focused service, API, and frontend journey tests:

```powershell
node --test backend\tests\unit\teamTravelService.test.js backend\tests\integration\teamTravel.test.js frontend\tests\team-travel.test.js
```

Run the journey browser checks and production build:

```powershell
node --test frontend\tests\performance\venueTravelBrowser.mjs
npm run build
```

Expected outcomes:

- Journey map markers contain no stop-order numerals or unknown-order text.
- Journey Details contains no separate ordered stop list.
- The From-To table remains and renders every returned leg in order.
- Ukraine's repeated Trnava visit retains its final `0.0 km` leg.
- Hungary's three supplied legs remain `1902.4 km`, `1902.4 km`, and `145.9 km`.
- Clearing or changing a selection and navigating away leave no stale map layer or table.
- Existing venue selection/history interactions continue to work.

## Manual browser check

Start the API and frontend in separate PowerShell terminals:

```powershell
npm run dev:api
```

```powershell
npm run dev:web
```

In the Venues view:

1. Select Ukraine. Confirm the map has no numbered stop markers, open Journey Details, and verify that the final `2026-10-02` → `2026-10-05` Trnava row is present with `0.0 km`.
2. Select Hungary. Verify that Journey Details shows the three From-To rows with distances `1902.4 km`, `1902.4 km`, and `145.9 km`.
3. Confirm there is no separate numbered stop list, then clear the selection and verify the journey overlay and details disappear while the venue list and history remain usable.

## Validation results

Validated on 2026-11-29:

- Focused backend unit/API and frontend model tests: **15 passed**.
- Journey browser regressions: **5 passed**.
- `npm run build`: **passed**.
- Full `npm test`: **89 passed**.
- `npm run test:performance`: **15 passed**, including the production build and existing dashboard, map, wheel, and navigation checks.
