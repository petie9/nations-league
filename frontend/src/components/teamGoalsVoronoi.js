import { voronoiMapSimulation } from "d3-voronoi-map";

const SVG_NS = "http://www.w3.org/2000/svg";
const MAX_ITERATIONS = 50;
const CONVERGENCE_RATIO = 0.01;

function createSeededRandom(seed = 0x1d3e5) {
  let state = seed;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function getPolygonArea(polygon) {
  let twiceArea = 0;
  for (let index = 0; index < polygon.length; index += 1) {
    const [x1, y1] = polygon[index];
    const [x2, y2] = polygon[(index + 1) % polygon.length];
    twiceArea += x1 * y2 - x2 * y1;
  }
  return Math.abs(twiceArea) / 2;
}

function getPolygonCenter(polygon) {
  const center = polygon.reduce(
    ([totalX, totalY], [x, y]) => [totalX + x, totalY + y],
    [0, 0],
  );
  return [center[0] / polygon.length, center[1] / polygon.length];
}

function createTeamColor(teamId) {
  const hue = (teamId * 137.508) % 360;
  return `hsl(${hue} 62% 38%)`;
}

function renderCell(svg, polygon, team, bounds) {
  if (!polygon.length) return;
  const path = document.createElementNS(SVG_NS, "path");
  const points = polygon.map(([x, y]) => `${x},${y}`).join("L");
  const area = getPolygonArea(polygon);
  path.setAttribute("d", `M${points}Z`);
  path.setAttribute("fill", createTeamColor(team.teamId));
  path.setAttribute("stroke", "#ffffff");
  path.setAttribute("stroke-width", "1.5");
  path.setAttribute("class", "team-goal-cell");
  path.setAttribute("aria-label", `${team.teamName}: ${team.goals} goals`);
  path.dataset.teamId = String(team.teamId);
  path.dataset.goals = String(team.goals);
  path.dataset.area = String(area);

  const title = document.createElementNS(SVG_NS, "title");
  title.textContent = `${team.teamName}: ${team.goals} goals`;
  path.append(title);
  svg.append(path);

  if (area < bounds.width * bounds.height * 0.012) return;
  const [centerX, centerY] = getPolygonCenter(polygon);
  const label = document.createElementNS(SVG_NS, "text");
  label.setAttribute("x", String(centerX));
  label.setAttribute("y", String(centerY));
  label.setAttribute("text-anchor", "middle");
  label.setAttribute("class", "team-goal-cell-label");
  label.textContent = `${team.teamCode} ${team.goals}`;
  label.setAttribute("aria-hidden", "true");
  svg.append(label);
}

function createLayout(cells, width, height) {
  const simulation = voronoiMapSimulation(cells)
    .weight((team) => team.goals)
    .size([width, height])
    .minWeightRatio(0)
    .convergenceRatio(CONVERGENCE_RATIO)
    .maxIterationCount(MAX_ITERATIONS)
    .prng(createSeededRandom())
    .stop();
  let state = simulation.state();
  while (!state.ended) {
    simulation.tick();
    state = simulation.state();
  }
  return state.polygons;
}

export function renderTeamGoalsVoronoi(chartHost, chartData) {
  let disposed = false;
  let observer;

  function render() {
    if (disposed) return;
    const { cells, accessibleDescription } = chartData;
    chartHost.replaceChildren();

    if (cells.length === 0) {
      const empty = document.createElement("p");
      empty.className = "team-goals-empty";
      empty.textContent = "No countries have scored in the selected completed matches.";
      chartHost.append(empty);
      return;
    }

    const width = Math.max(320, Math.round(chartHost.clientWidth || 640));
    const height = 320;
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.id = "overview-team-goals-chart";
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Goals by team, with cell areas proportional to goals scored");
    svg.setAttribute("aria-describedby", "overview-team-goals-description");
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");

    const description = document.getElementById("overview-team-goals-description");
    if (description) description.textContent = accessibleDescription;
    const polygons = createLayout(cells, width, height);
    for (const polygon of polygons) {
      if (!polygon || !polygon.site || !polygon.site.originalObject) continue;
      const team = polygon.site.originalObject.data.originalData;
      if (!team) continue;
      renderCell(svg, polygon, team, { width, height });
    }
    chartHost.append(svg);
  }

  render();
  if (typeof ResizeObserver === "function") {
    observer = new ResizeObserver(() => render());
    observer.observe(chartHost);
  }

  return () => {
    disposed = true;
    observer?.disconnect();
    chartHost.replaceChildren();
  };
}
