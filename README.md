# Nations League Analytics

An interactive dashboard for exploring UEFA Nations League results, team and
venue statistics, and player comparisons using the CSV data in `archive/`.

## Run locally

Install Node.js 24 and npm, then run these commands from the project root:

```powershell
npm install
npm run data:import
```

The import creates or refreshes the local database from the archive. Rows in
the summary, match and standings files with missing or invalid primary IDs are
skipped and listed in the import report; the original CSV files are unchanged.
Invalid references and other errors still stop the import. Start the API and
frontend in separate terminals:

```powershell
# Terminal 1
npm run dev:api
```

```powershell
# Terminal 2
npm run dev:web
```

Open the local address printed by Vite. Map tiles require an internet connection.
