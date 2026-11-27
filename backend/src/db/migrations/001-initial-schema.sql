CREATE TABLE IF NOT EXISTS teams (
  team_id INTEGER PRIMARY KEY CHECK (team_id > 0),
  team_name TEXT NOT NULL,
  team_code TEXT NOT NULL UNIQUE,
  country_code TEXT
);

CREATE TABLE IF NOT EXISTS venues (
  venue_id INTEGER PRIMARY KEY,
  stadium_name TEXT NOT NULL,
  stadium_city TEXT,
  stadium_country_code TEXT,
  latitude REAL,
  longitude REAL,
  location_precision TEXT NOT NULL DEFAULT 'unavailable'
    CHECK (location_precision IN ('approximate_city', 'unavailable')),
  coordinate_source TEXT,
  venue_key TEXT NOT NULL UNIQUE,
  CHECK ((latitude IS NULL AND longitude IS NULL) OR
         (latitude IS NOT NULL AND longitude IS NOT NULL))
);

CREATE TABLE IF NOT EXISTS matches (
  match_id INTEGER PRIMARY KEY CHECK (match_id > 0),
  status TEXT NOT NULL CHECK (status IN ('FINISHED', 'UPCOMING')),
  kickoff_date TEXT NOT NULL,
  kickoff_time TEXT,
  matchday INTEGER CHECK (matchday IS NULL OR matchday > 0),
  matchday_name TEXT,
  round_name TEXT,
  league_name TEXT NOT NULL,
  group_name TEXT,
  home_team_id INTEGER NOT NULL REFERENCES teams(team_id),
  away_team_id INTEGER NOT NULL REFERENCES teams(team_id),
  home_score INTEGER CHECK (home_score IS NULL OR home_score >= 0),
  away_score INTEGER CHECK (away_score IS NULL OR away_score >= 0),
  result TEXT CHECK (result IS NULL OR result IN ('HOME_WIN', 'AWAY_WIN', 'DRAW')),
  winner_team_id INTEGER REFERENCES teams(team_id),
  total_goals INTEGER CHECK (total_goals IS NULL OR total_goals >= 0),
  goal_difference INTEGER,
  home_points INTEGER CHECK (home_points IS NULL OR home_points >= 0),
  away_points INTEGER CHECK (away_points IS NULL OR away_points >= 0),
  venue_id INTEGER REFERENCES venues(venue_id),
  match_attendance INTEGER CHECK (match_attendance IS NULL OR match_attendance >= 0),
  CHECK (home_team_id <> away_team_id),
  CHECK (
    (status = 'UPCOMING' AND home_score IS NULL AND away_score IS NULL AND result IS NULL)
    OR status = 'FINISHED'
  )
);

CREATE TABLE IF NOT EXISTS standings (
  league_name TEXT NOT NULL,
  group_name TEXT NOT NULL,
  team_id INTEGER NOT NULL REFERENCES teams(team_id),
  position INTEGER NOT NULL CHECK (position > 0),
  played INTEGER NOT NULL CHECK (played >= 0),
  won INTEGER NOT NULL CHECK (won >= 0),
  drawn INTEGER NOT NULL CHECK (drawn >= 0),
  lost INTEGER NOT NULL CHECK (lost >= 0),
  goals_for INTEGER NOT NULL CHECK (goals_for >= 0),
  goals_against INTEGER NOT NULL CHECK (goals_against >= 0),
  goal_difference INTEGER NOT NULL,
  points INTEGER NOT NULL CHECK (points >= 0),
  PRIMARY KEY (group_name, team_id)
);

CREATE TABLE IF NOT EXISTS team_statistics (
  team_id INTEGER PRIMARY KEY REFERENCES teams(team_id) ON DELETE CASCADE,
  matches_appearance REAL,
  matches_win REAL,
  matches_draw REAL,
  matches_loss REAL,
  goals REAL,
  goals_scored_with_right REAL,
  goals_scored_with_left REAL,
  goals_scored_head REAL,
  goals_scored_other REAL,
  goals_scored_inside_penalty_area REAL,
  goals_scored_outside_penalty_area REAL,
  penalty_scored REAL,
  attempts REAL,
  attempts_on_target REAL,
  attempts_off_target REAL,
  attempts_blocked REAL,
  passes_accuracy REAL,
  passes_attempted REAL,
  passes_completed REAL,
  ball_possession REAL,
  cross_accuracy REAL,
  cross_attempted REAL,
  cross_completed REAL,
  free_kick REAL,
  attacks REAL,
  assists REAL,
  corners REAL,
  offsides REAL,
  recovered_ball REAL,
  tackles REAL,
  clearance_attempted REAL,
  saves REAL,
  goals_conceded REAL,
  own_goal_conceded REAL,
  saves_on_penalty REAL,
  clean_sheet REAL,
  punches REAL,
  fouls_committed REAL,
  fouls_suffered REAL,
  yellow_cards REAL,
  red_cards REAL
);

CREATE TABLE IF NOT EXISTS players (
  player_id INTEGER PRIMARY KEY CHECK (player_id > 0),
  player_name TEXT NOT NULL,
  country_code TEXT NOT NULL,
  position TEXT NOT NULL CHECK (position IN ('GOALKEEPER', 'DEFENDER', 'MIDFIELDER', 'FORWARD')),
  team_id INTEGER NOT NULL REFERENCES teams(team_id)
);

CREATE TABLE IF NOT EXISTS player_statistics (
  player_id INTEGER PRIMARY KEY REFERENCES players(player_id) ON DELETE CASCADE,
  minutes_played_official REAL,
  matches_appearance REAL,
  goals REAL,
  assists REAL,
  top_speed REAL,
  distance_covered REAL,
  goals_scored_with_right REAL,
  goals_scored_with_left REAL,
  goals_scored_head REAL,
  goals_scored_other REAL,
  goals_scored_inside_penalty_area REAL,
  goals_scored_outside_penalty_area REAL,
  penalty_scored REAL,
  attempts REAL,
  attempts_on_target REAL,
  attempts_off_target REAL,
  attempts_blocked REAL,
  passes_accuracy REAL,
  passes_attempted REAL,
  passes_completed REAL,
  cross_accuracy REAL,
  cross_attempted REAL,
  cross_completed REAL,
  free_kick REAL,
  corners REAL,
  offsides REAL,
  recovered_ball REAL,
  tackles REAL,
  clearance_attempted REAL,
  saves REAL,
  goals_conceded REAL,
  saves_on_penalty REAL,
  clean_sheet REAL,
  punches REAL,
  fouls_committed REAL,
  fouls_suffered REAL,
  yellow_cards REAL,
  red_cards REAL
);

CREATE INDEX IF NOT EXISTS idx_matches_status_date ON matches(status, kickoff_date);
CREATE INDEX IF NOT EXISTS idx_matches_competition ON matches(league_name, group_name, matchday);
CREATE INDEX IF NOT EXISTS idx_matches_home_team ON matches(home_team_id, status);
CREATE INDEX IF NOT EXISTS idx_matches_away_team ON matches(away_team_id, status);
CREATE INDEX IF NOT EXISTS idx_matches_venue ON matches(venue_id, status);
CREATE INDEX IF NOT EXISTS idx_standings_group_position ON standings(league_name, group_name, position);
CREATE INDEX IF NOT EXISTS idx_players_country_position ON players(country_code, position, team_id);
CREATE INDEX IF NOT EXISTS idx_teams_code ON teams(team_code);
