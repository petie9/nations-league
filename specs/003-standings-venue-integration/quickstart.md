# Quickstart: Standings and Venue Integration

This guide validates the country-driven map and group chart after implementation. API response details are in [contracts/api-changes.md](./contracts/api-changes.md); derived fields and map classes are in [data-model.md](./data-model.md).

## Prerequisites

- Node.js `>=24 <25`
- npm dependencies installed from the repository root
- The existing Nations League SQLite archive imported and available to the API
- A browser that can load the local frontend and OpenStreetMap tiles

## Automated validation

From the repository root:

```powershell
npm test
npm run build
```

Expected:

- All unit and integration tests pass, including latest reconstructed rankings, missing-history handling, team/geometry crosswalks, and country search.
- The Vite production build completes successfully.

To run focused tests while developing, execute the corresponding `node --test` test file(s), then rerun the complete suite and build before completion.

## Run the application

Start the API and frontend in separate terminals from the repository root:

```powershell
npm run dev:api
npm run dev:web
```

Open the Vite URL printed by the frontend process. The API is served under `/api/v1` by the local development setup.

## Browser walkthrough

1. On a wide viewport, verify the primary navigation is a left sidebar and there is no separate Standings item.
2. Open **Venues**. Confirm that page surfaces are white/neutral gray and that the map includes an explanatory rank legend.
3. Type part of a participating country name. Confirm suggestions match case-insensitively and show names only, with no codes or flags. Verify the no-results state with a non-matching query.
4. Select a country with completed matches. Confirm:
   - Its area is colored green when first, red when last, and gray when at an intermediate position.
   - The map's other participating areas reflect their own group's latest reconstructed position.
   - Only venues with a completed match involving that team are highlighted; venue markers remain neutral and selectable.
   - The group line chart appears in Venues and contains the selected team's group series only.
   - The chart's reconstructed matchday table is absent.
5. Clear the selection. Confirm team-specific venue highlighting and the selected group chart are cleared while the general venue map remains available.
6. Select a team whose group has no completed history or whose area has no usable geometry. Confirm no fabricated rank, area, or unrelated chart appears.
7. Select an individual venue and confirm its existing match-history interaction still works.
8. Repeat the navigation and selection walkthrough at a narrow viewport. Confirm the compact side navigation remains operable without obscuring search, map, or chart.

## Data/attribution check

Verify the bundled boundary asset is local, simplified, and mapped by the explicit crosswalk; check that each active archive team is either mapped to its intended area or deliberately marked unavailable. Confirm the map credits and README identify the pinned boundary source and comply with the license/attribution recorded for that source release. OSM tile attribution must remain visible as well.
