# UEFA Nations League 2026/27 - Finished Matches & Tournament Stats

Welcome to the comprehensive, up-to-date dataset for the **UEFA Nations League 2026/27** season!

This dataset contains complete fixture results for **104 finished matches** across Matchdays 1 to 4 (as of October 2026), current league phase group standings, and detailed player & team performance statistics covering all **54 participating European national teams** and **1468 players**.

---

## 📁 Dataset Files Overview

| File | Description | Rows | Columns |
| :--- | :--- | :---: | :---: |
| **`finished_matches.csv`** | All completed matches with scores, result, winner, goal diff, attendance, and stadium | 104 | 34 |
| **`group_standings.csv`** | Group standings table across all 4 Leagues (A, B, C, D) with P, W, D, L, GF, GA, GD, Pts | 54 | 14 |
| **`matches.csv`** | Full tournament schedule (104 finished + remaining upcoming fixtures) | 156 | 34 |
| **`players_summary.csv`** | Consolidated player performance table (1 row per player with 38+ metrics) | 1468 | 44 |
| **`players_latest.csv`** | Official UEFA category breakdown (8 stat categories per player) | 11,752 | 47 |
| **`teams_summary.csv`** | Consolidated national team performance table (1 row per team with 39+ metrics) | 54 | 45 |
| **`teams_latest.csv`** | Official UEFA category breakdown (8 stat categories per national team) | 432 | 48 |

---

## 📊 Schema & Column Dictionaries

### 1. `finished_matches.csv`
- `match_id`: Unique UEFA match identifier
- `matchday`: Matchday sequence number (1, 2, 3, 4)
- `matchday_name`: Short matchday label (`MD1`, `MD2`, `MD3`, `MD4`)
- `round_name`: Competition stage (e.g., `League phase`)
- `league_name`: UEFA League tier (`League A`, `League B`, `League C`, `League D`)
- `group_name`: Specific group (e.g., `Group A1`, `Group B3`, etc.)
- `status`: Match status (`FINISHED`)
- `kickoff_date`: Kickoff date (`YYYY-MM-DD`)
- `kickoff_time`: Kickoff time in UTC ISO format (`YYYY-MM-DDTHH:MM:SSZ`)
- `home_team_name` / `away_team_name`: Official international national team names
- `home_team_code` / `away_team_code`: 3-letter FIFA/UEFA country codes (`ENG`, `ESP`, `FRA`, `GER`, etc.)
- `home_score` / `away_score`: Final goals scored by home and away teams
- `result`: Outcome from home perspective (`HOME_WIN`, `AWAY_WIN`, `DRAW`)
- `winner_team_name`: Name of the winning team (or `Draw`)
- `winner_team_id`: UEFA team ID of winning team (null for draws)
- `total_goals`: Aggregate goals scored in the match
- `goal_difference`: `home_score - away_score`
- `home_points` / `away_points`: Points awarded according to 3-point system (3 for win, 1 for draw, 0 for loss)
- `stadium_name`: Stadium name in official English translation
- `stadium_city`: Host city name
- `stadium_country_code`: Host country code
- `match_attendance`: Number of spectators present

### 2. `group_standings.csv`
- `league_name`: League A, B, C, or D
- `group_name`: Group identifier (e.g. Group A1, Group A2)
- `position`: Current group ranking (1 to 4)
- `team_name`: National team name
- `team_code`: 3-letter code
- `played` (`P`): Matches played
- `won` (`W`): Matches won
- `drawn` (`D`): Matches drawn
- `lost` (`L`): Matches lost
- `goals_for` (`GF`): Goals scored
- `goals_against` (`GA`): Goals conceded
- `goal_difference` (`GD`): Goal differential (`GF - GA`)
- `points` (`Pts`): Total points accumulated

### 3. `players_summary.csv` & `teams_summary.csv`
Metrics covered across all 8 UEFA official statistical domains:
1. **Key Stats**: Minutes played, appearances, goals, assists, top speed (km/h), distance covered (km)
2. **Goals**: Goals inside/outside box, right foot, left foot, header, penalties
3. **Attempts**: Total attempts, on target, off target, blocked
4. **Distribution**: Passes completed, passes attempted, passing accuracy %, crosses completed, free kicks
5. **Attacking**: Assists, corners, offsides
6. **Defending**: Balls recovered, tackles won, clearances attempted
7. **Goalkeeping**: Saves, goals conceded, clean sheets, penalty saves, punches
8. **Disciplinary**: Fouls committed, fouls suffered, yellow cards, red cards

---

## 💡 Suggested Kaggle Analysis Ideas

- **Home Advantage Analysis**: Compare home win rates (104 matches: 39 Home Wins vs 37 Away Wins vs 28 Draws).
- **Match Outcome Prediction**: Train machine learning models (XGBoost, Logistic Regression) to predict match results using team statistics.
- **Top Scorers & Playmakers**: Correlate player attempts on target vs goals scored to identify the most clinical finishers.
- **Fair Play & Referee Analytics**: Analyze foul rates, yellow and red card frequencies across different leagues and matchdays.
- **Attendance Patterns**: Study attendance figures across stadium venues, host cities, and league tiers.

---

## 🛡️ Data Source & Integrity

- **Source**: Directly collected via official UEFA JSON/REST endpoints (`compstats.uefa.com` and `match.uefa.com`).
- **Encoding**: UTF-8 with BOM (`utf-8-sig`) ensuring special characters and accents (*Luka Modrić*, *João Félix*, *Kylian Mbappé*, *Estádio José Alvalade*) render accurately across Excel, PowerBI, and Python.
