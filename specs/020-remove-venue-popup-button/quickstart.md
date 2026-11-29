# Validation: Venue Popup

Prerequisites: Node 24, installed project dependencies, archive data, and Chrome/Chromium as found by the existing browser fixture.

From the repository root:

```powershell
npm run build
node --test --test-concurrency=1 frontend\tests\performance\venueWheelBrowser.mjs
```

In the Venues view select a stadium marker: its history loads automatically, the popup shows stadium details without a "View matches" button, and its close control works. Repeat by keyboard and touch, at desktop and 390px, and for separate stadiums at a shared location. Check loading, empty, error and rapidly changed selections; venue list selection and map navigation must still work. See the [interface contract](./contracts/venue-popup.md) and [data model](./data-model.md).
