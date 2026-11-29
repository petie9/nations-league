# Nations League Analytics

An interactive dashboard for exploring UEFA Nations League results, team and venue statistics, and player comparisons using the CSV data in `archive/`.

## Dataset source

The dataset is available on Kaggle:

[UEFA Nations League 2026](https://www.kaggle.com/datasets/subhashb21022/uefa-nations-league-2026)

The dataset contains data from the **first four matchdays of the 2026/27 UEFA Nations League season**, including match results, team statistics, group standings, player statistics, and venue information.

## Run locally

Install Node.js 24 and npm, then run these commands from the project root:

```powershell
npm install
npm run data:import
```

The import creates or refreshes the local database from the archive. Rows in the summary, match and standings files with missing or invalid primary IDs are skipped and listed in the import report; the original CSV files are unchanged. Invalid references and other errors still stop the import.

Start the API and frontend in separate terminals:

```powershell
# Terminal 1
npm run dev:api
```

```powershell
# Terminal 2
npm run dev:web
```

Open the local address printed by Vite. Map tiles require an internet connection.
