import { ApiError } from "../api/middleware/apiError.js";
import { listTeamTravelMatches } from "../db/repositories/teamTravelRepository.js";

const EARTH_RADIUS_KM = 6371.0088;

function timestamp(match) {
  if (!match.kickoffTime) return null;
  const value = Date.parse(match.kickoffTime);
  return Number.isFinite(value) ? value : null;
}

function compareMatches(left, right) {
  const leftTime = timestamp(left);
  const rightTime = timestamp(right);
  if (leftTime !== null && rightTime !== null) {
    return Math.sign(leftTime - rightTime) || Math.sign(left.matchId - right.matchId);
  }
  return Math.sign(left.kickoffDate.localeCompare(right.kickoffDate));
}

function makeBlocks(matches) {
  const dates = new Map();
  for (const match of matches) {
    if (!dates.has(match.kickoffDate)) dates.set(match.kickoffDate, []);
    dates.get(match.kickoffDate).push(match);
  }
  const blocks = [];
  for (const [date, group] of dates) {
    if (group.length > 1 && group.some((match) => timestamp(match) === null)) {
      blocks.push({ date, ordered: false, matches: group });
    } else {
      for (const match of group) blocks.push({ date, ordered: true, matches: [match] });
    }
  }
  function compareBlocks(left, right) {
    const directions = new Set(left.matches.flatMap((a) => right.matches.map((b) => compareMatches(a, b))));
    return directions.size === 1 ? [...directions][0] : 0;
  }
  blocks.sort(compareBlocks);
  for (let i = 0; i < blocks.length; i++) {
    for (let j = i + 1; j < blocks.length; j++) {
      if (compareBlocks(blocks[i], blocks[j]) !== -1) {
        return [{ date: null, ordered: false, matches: [...matches] }];
      }
    }
  }
  return blocks;
}

function hasCoordinates(venue) {
  return venue?.locationPrecision === "approximate_city"
    && Number.isFinite(venue.latitude) && venue.latitude >= -90 && venue.latitude <= 90
    && Number.isFinite(venue.longitude) && venue.longitude >= -180 && venue.longitude <= 180;
}

function distance(from, to) {
  const radians = (value) => value * Math.PI / 180;
  const dLat = radians(to.latitude - from.latitude);
  const dLon = radians(to.longitude - from.longitude);
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(Math.max(0, Math.min(1, a))));
}

function rounded(value) {
  return Math.round(value * 10) / 10;
}

export function createTravelJourney(team, matches) {
  const blocks = makeBlocks(matches);
  const legs = [];
  let total = 0;
  let known = 0;
  function addLeg(fromBlock, toBlock, reason = null) {
    const from = blocks[fromBlock];
    const to = blocks[toBlock];
    if (!reason && (!from.ordered || !to.ordered)) reason = "ambiguous_order";
    if (!reason && (!hasCoordinates(from.matches[0].venue) || !hasCoordinates(to.matches[0].venue))) {
      reason = "location_unavailable";
    }
    let distanceKm = null;
    if (!reason) {
      const raw = distance(from.matches[0].venue, to.matches[0].venue);
      total += raw;
      known++;
      distanceKm = rounded(raw);
    }
    legs.push({ fromBlock, toBlock, status: reason ? "unavailable" : "known", distanceKm, reason });
  }
  blocks.forEach((block, index) => {
    if (index > 0) addLeg(index - 1, index);
    if (!block.ordered) addLeg(index, index, "ambiguous_order");
  });
  return {
    team, scope: "all_completed_matches", distanceUnit: "km", coordinatePrecision: "approximate_city",
    completeness: !known ? "unavailable" : legs.some((leg) => leg.status !== "known") ? "partial" : "complete",
    totalKm: known ? rounded(total) : null,
    blocks: blocks.map((block) => ({
      ...block,
      matches: block.matches.map((match) => ({
        matchId: match.matchId, kickoffDate: match.kickoffDate, kickoffTime: match.kickoffTime,
        venue: match.venue ? {
          venueId: match.venue.venueId, stadiumName: match.venue.stadiumName,
          city: match.venue.city, countryCode: match.venue.countryCode,
          latitude: hasCoordinates(match.venue) ? match.venue.latitude : null,
          longitude: hasCoordinates(match.venue) ? match.venue.longitude : null,
          locationPrecision: hasCoordinates(match.venue) ? "approximate_city" : "unavailable",
        } : null,
      })),
    })),
    legs,
  };
}

export function getTeamTravel(database, teamId) {
  const team = database.prepare("SELECT team_id, team_name, team_code FROM teams WHERE team_id = ?").get(teamId);
  if (!team) throw new ApiError(404, "NOT_FOUND", `Team ${teamId} was not found.`);
  return createTravelJourney(
    { teamId: team.team_id, teamName: team.team_name, teamCode: team.team_code },
    listTeamTravelMatches(database, teamId),
  );
}
