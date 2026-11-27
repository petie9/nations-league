import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const MATCH_COLUMNS = [
  "match_id", "matchday", "matchday_name", "round_name", "league_name", "group_name",
  "status", "kickoff_date", "kickoff_time", "home_team_id", "home_team_name",
  "home_team_code", "away_team_id", "away_team_name", "away_team_code",
  "home_score", "away_score", "result", "winner_team_id", "total_goals",
  "goal_difference", "home_points", "away_points", "stadium_name", "stadium_city",
  "stadium_country_code", "match_attendance",
];
const TEAM_COLUMNS = ["team_id", "team_name", "team_code", "country_code", "matches_appearance", "goals"];
const PLAYER_COLUMNS = [
  "player_id", "player_name", "country_code", "position", "team_id", "team_name",
  "minutes_played_official", "matches_appearance", "goals", "assists",
];
const STANDING_COLUMNS = [
  "league_name", "group_name", "position", "team_name", "team_code", "team_id",
  "played", "won", "drawn", "lost", "goals_for", "goals_against", "goal_difference", "points",
];

function encodeCsv(columns, rows) {
  const escape = (value) => {
    const text = value === null || value === undefined ? "" : String(value);
    return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  return `\uFEFF${[columns, ...rows.map((row) => columns.map((column) => row[column] ?? ""))]
    .map((row) => row.map(escape).join(","))
    .join("\r\n")}\r\n`;
}

function match(overrides = {}) {
  return {
    match_id: "1",
    matchday: "1",
    matchday_name: "MD1",
    round_name: "League phase",
    league_name: "League A",
    group_name: "Group A1",
    status: "FINISHED",
    kickoff_date: "2026-09-24",
    kickoff_time: "2026-09-24T18:45:00Z",
    home_team_id: "1",
    home_team_name: "England",
    home_team_code: "ENG",
    away_team_id: "2",
    away_team_name: "France",
    away_team_code: "FRA",
    home_score: "1",
    away_score: "0",
    result: "HOME_WIN",
    winner_team_id: "1",
    total_goals: "1",
    goal_difference: "1",
    home_points: "3",
    away_points: "0",
    stadium_name: " Wembley Stadium ",
    stadium_city: " London ",
    stadium_country_code: "ENG",
    match_attendance: "90000",
    ...overrides,
  };
}

export function writeArchiveFixture(directory, options = {}) {
  mkdirSync(directory, { recursive: true });

  const teams = [
    { team_id: "1", team_name: "England", team_code: "ENG", country_code: "ENG", matches_appearance: "1", goals: "1" },
    { team_id: "2", team_name: "France", team_code: "FRA", country_code: "FRA", matches_appearance: "1", goals: "0" },
  ];
  const players = [{
    player_id: "10",
    player_name: "Test Player",
    country_code: "ENG",
    position: options.invalidPlayerPosition ? "UNKNOWN" : "FORWARD",
    team_id: "1",
    team_name: "England",
    minutes_played_official: "90",
    matches_appearance: "1",
    goals: "1",
    assists: "0",
  }];
  const scheduled = [
    match(),
    match({
      match_id: "2",
      status: "UPCOMING",
      kickoff_date: "2027-03-01",
      kickoff_time: "2027-03-01T18:45:00Z",
      home_score: "",
      away_score: "",
      result: "",
      winner_team_id: "",
      total_goals: "",
      goal_difference: "",
      home_points: "",
      away_points: "",
      match_attendance: "",
    }),
  ];
  const additionalFinishedMatches = (options.additionalFinishedMatches || [])
    .map((overrides) => match({ ...overrides, status: "FINISHED" }));
  const additionalUpcomingMatches = (options.additionalUpcomingMatches || []).map((overrides) => match({
    status: "UPCOMING",
    kickoff_date: "2027-03-01",
    kickoff_time: "2027-03-01T18:45:00Z",
    home_score: "",
    away_score: "",
    result: "",
    winner_team_id: "",
    total_goals: "",
    goal_difference: "",
    home_points: "",
    away_points: "",
    match_attendance: "",
    ...overrides,
  }));
  scheduled.push(...additionalFinishedMatches, ...additionalUpcomingMatches);
  if (options.invalidHomeTeam) scheduled[1].home_team_id = "999";

  const finished = [
    match({ home_score: options.authoritativeScore ?? "2", total_goals: "2" }),
    ...additionalFinishedMatches,
  ];
  const standings = [
    {
      league_name: "League A", group_name: "Group A1", position: "1",
      team_name: "England", team_code: "ENG", team_id: "1", played: "1", won: "1",
      drawn: "0", lost: "0", goals_for: "2", goals_against: "0", goal_difference: "2", points: "3",
    },
    {
      league_name: "League A", group_name: "Group A1", position: "2",
      team_name: "France", team_code: "FRA", team_id: "2", played: "1", won: "0",
      drawn: "0", lost: "1", goals_for: "0", goals_against: "2", goal_difference: "-2", points: "0",
    },
  ];

  const files = [
    ["matches.csv", MATCH_COLUMNS, scheduled],
    ["finished_matches.csv", MATCH_COLUMNS, finished],
    ["group_standings.csv", STANDING_COLUMNS, standings],
    ["teams_summary.csv", TEAM_COLUMNS, teams],
    ["players_summary.csv", PLAYER_COLUMNS, players],
  ];
  for (const [fileName, columns, rows] of files) {
    writeFileSync(path.join(directory, fileName), encodeCsv(columns, rows), "utf8");
  }
  if (options.includeCategories) {
    writeFileSync(
      path.join(directory, "players_latest.csv"),
      encodeCsv(["player_id", "source_stat_category"], [
        { player_id: "10", source_stat_category: "key_stats" },
        { player_id: "10", source_stat_category: "goals" },
        { player_id: "10", source_stat_category: "key_stats" },
        { player_id: "", source_stat_category: "disciplinary" },
      ]),
      "utf8",
    );
    writeFileSync(
      path.join(directory, "teams_latest.csv"),
      encodeCsv(["team_id", "source_stat_category"], [
        { team_id: "1", source_stat_category: "key_stats" },
        { team_id: "1", source_stat_category: "goals" },
      ]),
      "utf8",
    );
  }
}
