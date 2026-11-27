const PLAYER_POSITIONS = ["GOALKEEPER", "DEFENDER", "MIDFIELDER", "FORWARD"];

export function normalizePlayerFilters(values = {}) {
  const filters = {};
  const countryCode = typeof values.countryCode === "string" ? values.countryCode.trim().toUpperCase() : "";
  const position = typeof values.position === "string" ? values.position.trim().toUpperCase() : "";
  if (countryCode) filters.countryCode = countryCode;
  if (position) {
    if (!PLAYER_POSITIONS.includes(position)) {
      throw new Error("Select a valid player position.");
    }
    filters.position = position;
  }
  const teamId = typeof values.teamId === "string" ? values.teamId.trim() : values.teamId;
  if (teamId !== undefined && teamId !== null && teamId !== "") {
    const parsed = Number(teamId);
    if (!Number.isSafeInteger(parsed) || parsed < 1) {
      throw new Error("Team ID must be a positive integer.");
    }
    filters.teamId = parsed;
  }
  return filters;
}
