import { ApiError } from "../api/middleware/apiError.js";

const PLAYER_COMPARISON_METRICS = [
  { key: "goals", label: "Goals", column: "goals" },
  { key: "assists", label: "Assists", column: "assists" },
  { key: "attempts", label: "Attempts", column: "attempts" },
  { key: "passesCompleted", label: "Completed passes", column: "passes_completed" },
  { key: "tackles", label: "Tackles", column: "tackles" },
  { key: "saves", label: "Saves", column: "saves" },
];
const POSITION_ORDER = ["GOALKEEPER", "DEFENDER", "MIDFIELDER", "FORWARD"];

function playerFilters(filters) {
  const clauses = [];
  const values = [];
  if (filters.countryCode) {
    clauses.push("p.country_code = ?");
    values.push(filters.countryCode.toUpperCase());
  }
  if (filters.position) {
    clauses.push("p.position = ?");
    values.push(filters.position);
  }
  if (filters.teamId !== undefined) {
    clauses.push("p.team_id = ?");
    values.push(filters.teamId);
  }
  if (filters.search) {
    clauses.push("instr(lower(p.player_name), lower(?)) > 0");
    values.push(filters.search);
  }
  return { sql: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "", values };
}

function serializePlayerOption(row) {
  return {
    playerId: row.player_id,
    playerName: row.player_name,
    team: { teamId: row.team_id, teamName: row.team_name, teamCode: row.team_code },
    countryCode: row.country_code,
    position: row.position,
  };
}

function findPlayer(database, playerId) {
  return database.prepare(`
    SELECT p.player_id, p.player_name, p.country_code, p.position,
      p.team_id, t.team_name, t.team_code, ps.*
    FROM players p
    JOIN teams t ON t.team_id = p.team_id
    JOIN player_statistics ps ON ps.player_id = p.player_id
    WHERE p.player_id = ?
  `).get(playerId);
}

export function calculatePercentile(value, sortedValues) {
  if (value === null || value === undefined) return null;
  const values = sortedValues.filter((item) => item !== null && item !== undefined)
    .map(Number)
    .sort((left, right) => left - right);
  if (values.some((item) => !Number.isFinite(item)) || !Number.isFinite(Number(value))) {
    throw new TypeError("Percentile values must be finite numbers.");
  }
  if (values.length === 0) {
    throw new RangeError("A percentile population cannot be empty for an available value.");
  }

  let lowerCount = 0;
  let equalCount = 0;
  for (const item of values) {
    if (item < Number(value)) lowerCount += 1;
    else if (item === Number(value)) equalCount += 1;
  }
  if (equalCount === 0) {
    throw new RangeError("The value must be present in its percentile population.");
  }
  if (values.length === 1) return 50;
  const averageRank = lowerCount + (equalCount + 1) / 2;
  return 100 * (averageRank - 1) / (values.length - 1);
}

export function listPlayers(database, filters = {}) {
  const { page = 1, pageSize = 50, ...criteria } = filters;
  const where = playerFilters(criteria);
  const total = database.prepare(`
    SELECT COUNT(*) AS total
    FROM players p
    ${where.sql}
  `).get(...where.values).total;
  const rows = database.prepare(`
    SELECT p.player_id, p.player_name, p.country_code, p.position,
      p.team_id, t.team_name, t.team_code
    FROM players p
    JOIN teams t ON t.team_id = p.team_id
    ${where.sql}
    ORDER BY p.player_name COLLATE NOCASE, p.player_id
    LIMIT ? OFFSET ?
  `).all(...where.values, pageSize, (page - 1) * pageSize);

  return {
    data: rows.map(serializePlayerOption),
    meta: { page, pageSize, total },
  };
}

export function listPlayerFilters(database) {
  const countryCodes = database.prepare(
    "SELECT DISTINCT country_code FROM players ORDER BY country_code",
  ).all().map((row) => row.country_code);
  const foundPositions = new Set(database.prepare(
    "SELECT DISTINCT position FROM players ORDER BY position",
  ).all().map((row) => row.position));
  return {
    data: {
      countryCodes,
      positions: POSITION_ORDER.filter((position) => foundPositions.has(position)),
    },
  };
}

export function comparePlayers(database, playerAId, playerBId) {
  if (playerAId === playerBId) {
    throw new ApiError(400, "VALIDATION_ERROR", "Select two different players to compare.");
  }

  const playerA = findPlayer(database, playerAId);
  const playerB = findPlayer(database, playerBId);
  if (!playerA || !playerB) {
    throw new ApiError(404, "NOT_FOUND", "One or both selected players were not found.");
  }

  const metrics = PLAYER_COMPARISON_METRICS.map(({ key, label, column }) => {
    const population = database.prepare(`
      SELECT ${column} AS value
      FROM player_statistics
      WHERE ${column} IS NOT NULL
      ORDER BY ${column}
    `).all().map((row) => row.value);
    const valueFor = (player) => ({
      rawValue: player[column] ?? null,
      percentile: calculatePercentile(player[column], population),
    });
    return {
      key,
      label,
      playerA: valueFor(playerA),
      playerB: valueFor(playerB),
    };
  });

  return {
    data: {
      playerA: serializePlayerOption(playerA),
      playerB: serializePlayerOption(playerB),
      metrics,
    },
  };
}
