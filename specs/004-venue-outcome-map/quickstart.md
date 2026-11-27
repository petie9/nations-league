# Quickstart: Venue Outcome Map and Country Selection

This guide validates the venue outcome markers, their group labels, and browseable country selection. The derived response fields are described in [contracts/venues-api.md](./contracts/venues-api.md), and their source rules are in [data-model.md](./data-model.md).

## Prerequisites

- Node.js `>=24 <25`
- npm dependencies installed from the repository root
- The current Nations League archive imported and available to the API
- A browser with network access for OpenStreetMap tiles

## Automated validation

From the repository root:

```powershell
npm test
npm run build
npm run test:performance
```

Expected:

- Unit and integration tests pass for home outcome segmentation, group-code derivation, name filtering, and shared-coordinate venue behavior.
- The production build completes successfully.
- The browser performance check remains within the project's existing render and filter targets.

## Run the application

Start the API and frontend in separate terminals:

```powershell
npm run dev:api
npm run dev:web
```

Open the frontend URL printed by Vite.

## Browser walkthrough

1. Open **Venues** at a wide viewport. Confirm the standard geographic basemap and venue points appear, with no standings-colored country areas or country-rank legend.
2. Inspect a venue with a single completed home result. Confirm its ring has exactly one segment in the correct color.
3. Inspect a venue with multiple completed matches, preferably including a home win, draw, and home loss. Compare its ring segment count and colors to the venue response and match history.
4. Confirm the point center shows the venue's distinct group codes (for example A1 or B2). Inspect a venue with multiple groups and verify each code remains available in its text details.
5. Open the country selector without typing. Select a country from the options and confirm its completed-match venues are highlighted and its group chart appears.
6. Clear the selection, then type a partial country name and select a result. Confirm the same behavior; verify no-results, keyboard navigation, and name-only labels.
7. Zoom and pan the map. At a shared location such as Budapest, choose each listed stadium and confirm its own result segments, group codes, and match history remain separate.
8. Select a venue with approximate coordinates and confirm the interface calls it an approximate host-city location. Select a venue without coordinates and confirm it remains available in the list without a marker.
9. Confirm the group chart's existing empty and error states remain correct when a selected group's history is unavailable.

## Data validation

- `GET /api/v1/venues` returns one `homeMatchOutcomes` item per completed, score-complete match at each venue and does not include scheduled or incomplete matches in that array.
- `groupCodes` contains distinct codes from finished venue matches with known group identities, including finished score-incomplete matches; scheduled fixtures are excluded. This list does not change the outcome count.
- A selected team's venue highlights are based on completed match participation and do not alter the home-result ring.
- OpenStreetMap tile attribution remains visible; the retired country-boundary asset and its attribution are no longer loaded by the Venues map.
