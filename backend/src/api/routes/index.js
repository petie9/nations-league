import { Router } from "express";
import { ApiError } from "../middleware/apiError.js";
import { parsePathInteger, validateQuery } from "../middleware/validateQuery.js";
import { getOverview, getTeamAttemptsGoals, listStandings } from "../../services/overviewService.js";
import { getStandingsHistory, getStandingsRankings } from "../../services/standingsHistoryService.js";
import { listVenueMatches, listVenues } from "../../services/venueService.js";
import { getTeamHomeAway, getTeamResultFilterOptions, listTeams } from "../../services/teamHomeAwayService.js";
import { getTeamTravel } from "../../services/teamTravelService.js";
import { comparePlayers, listPlayerFilters, listPlayers } from "../../services/playerService.js";

const overviewQuery = {
  league: { type: "text" },
  group: { type: "text" },
  matchday: { type: "integer", min: 1 },
  dateFrom: { type: "date" },
  dateTo: { type: "date" },
};
const paginationQuery = {
  page: { type: "integer", min: 1, defaultValue: 1 },
  pageSize: { type: "integer", min: 1, max: 100, defaultValue: 50 },
};
const playerQuery = {
  countryCode: { type: "text", maxLength: 3 },
  position: { type: "enum", values: ["GOALKEEPER", "DEFENDER", "MIDFIELDER", "FORWARD"] },
  teamId: { type: "integer", min: 1 },
  search: { type: "text", maxLength: 100 },
  page: paginationQuery.page,
  pageSize: paginationQuery.pageSize,
};
const playerComparisonQuery = {
  playerAId: { type: "integer", min: 1, required: true },
  playerBId: { type: "integer", min: 1, required: true },
  teamId: { type: "integer", min: 1 },
  venueId: { type: "integer", min: 1 },
};

export function createApiRouter(database, config = {}) {
  const router = Router();

  router.get("/health", (_request, response) => {
    response.json({ status: "ok" });
  });
  router.get("/overview", validateQuery(overviewQuery), (request, response) => {
    if (!database) {
      throw new ApiError(503, "DATA_UNAVAILABLE", "The analytics database is not ready.");
    }
    response.json(getOverview(database, request.validatedQuery));
  });
  router.get("/overview/team-attempts-goals", validateQuery({}), (_request, response) => {
    if (!database) {
      return response.status(503).json({
        error: { code: "DATA_UNAVAILABLE", message: "The analytics database is not ready." },
      });
    }
    response.json(getTeamAttemptsGoals(database));
  });
  router.get(
    "/standings",
    validateQuery({
      league: { type: "text" },
      group: { type: "text" },
    }),
    (request, response) => {
      if (!database) {
        throw new ApiError(503, "DATA_UNAVAILABLE", "The analytics database is not ready.");
      }
      response.json(listStandings(database, request.validatedQuery));
    },
  );
  router.get(
    "/standings/history",
    validateQuery({
      group: { type: "text", required: true },
      league: { type: "text" },
    }),
    (request, response) => {
      if (!database) {
        throw new ApiError(503, "DATA_UNAVAILABLE", "The analytics database is not ready.");
      }
      const { league, group } = request.validatedQuery;
      response.json(getStandingsHistory(database, league, group));
    },
  );
  router.get("/standings/rankings", validateQuery({}), (_request, response) => {
    if (!database) {
      throw new ApiError(503, "DATA_UNAVAILABLE", "The analytics database is not ready.");
    }
    response.json(getStandingsRankings(database));
  });
  router.get("/teams", validateQuery({}), (_request, response) => {
    if (!database) {
      throw new ApiError(503, "DATA_UNAVAILABLE", "The analytics database is not ready.");
    }
    response.json(listTeams(database));
  });
  router.get("/teams/:teamId/travel", validateQuery({}), (request, response) => {
    if (!database) {
      return response.status(503).json({
        error: { code: "DATA_UNAVAILABLE", message: "The analytics database is not ready." },
      });
    }
    const teamId = parsePathInteger(request.params.teamId, "teamId");
    response.json({ data: getTeamTravel(database, teamId) });
  });
  router.get("/teams/:teamId/result-filter-options", validateQuery({}), (request, response) => {
    if (!database) {
      return response.status(503).json({
        error: { code: "DATA_UNAVAILABLE", message: "The analytics database is not ready." },
      });
    }
    const teamId = parsePathInteger(request.params.teamId, "teamId");
    response.json({ data: getTeamResultFilterOptions(database, teamId) });
  });
  router.get(
    "/teams/:teamId/results",
    validateQuery(overviewQuery),
    (request, response) => {
      if (!database) {
        throw new ApiError(503, "DATA_UNAVAILABLE", "The analytics database is not ready.");
      }
      const teamId = parsePathInteger(request.params.teamId, "teamId");
      response.json({
        data: getTeamHomeAway(database, teamId, request.validatedQuery),
      });
    },
  );
  router.get("/players/filters", validateQuery({}), (_request, response) => {
    if (!database) {
      throw new ApiError(503, "DATA_UNAVAILABLE", "The analytics database is not ready.");
    }
    response.json(listPlayerFilters(database));
  });
  router.get("/players/compare", validateQuery(playerComparisonQuery), (request, response) => {
    if (!database) {
      throw new ApiError(503, "DATA_UNAVAILABLE", "The analytics database is not ready.");
    }
    const { playerAId, playerBId } = request.validatedQuery;
    response.json(comparePlayers(database, playerAId, playerBId));
  });
  router.get("/players", validateQuery(playerQuery), (request, response) => {
    if (!database) {
      throw new ApiError(503, "DATA_UNAVAILABLE", "The analytics database is not ready.");
    }
    response.json(listPlayers(database, request.validatedQuery));
  });
  router.get("/venues", validateQuery({}), (_request, response) => {
    if (!database) {
      throw new ApiError(503, "DATA_UNAVAILABLE", "The analytics database is not ready.");
    }
    response.json(listVenues(database));
  });
  router.get("/venues/:venueId/matches", validateQuery(paginationQuery), (request, response) => {
    if (!database) {
      throw new ApiError(503, "DATA_UNAVAILABLE", "The analytics database is not ready.");
    }
    const venueId = parsePathInteger(request.params.venueId, "venueId");
    response.json(listVenueMatches(database, venueId, request.validatedQuery));
  });
  router.get("/config", validateQuery({}), (_request, response) => {
    response.json({
      mapTileUrl: config.mapTileUrl || "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    });
  });
  router.use((_request, _response, next) => {
    next(new ApiError(404, "NOT_FOUND", "API endpoint not found."));
  });

  return router;
}
