import {
  area,
  curveBasis,
  stack,
  stackOffsetWiggle,
  stackOrderInsideOut,
} from "d3-shape";

const SVG_NS = "http://www.w3.org/2000/svg";
const HEIGHT = 360;
const MARGINS = { top: 24, right: 20, bottom: 52, left: 64 };

function createSvgElement(tag, attributes = {}, text) {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, String(value));
  }
  if (text !== undefined) element.textContent = text;
  return element;
}

function createTeamColor(teamId) {
  return `hsl(${(teamId * 137.508) % 360} 62% 38%)`;
}

function createTeamDetail(team, matchdayGoals) {
  const values = matchdayGoals.map(({ matchday, goals }) => `Matchday ${matchday}: ${goals} goals`);
  return `${team.teamName}: ${values.join(", ")}`;
}

function renderLegend(container, teams) {
  const legend = document.createElement("ul");
  legend.id = "venue-group-goals-legend";
  legend.className = "team-goals-streamgraph-legend";
  legend.setAttribute("aria-label", "Teams in the selected group");
  for (const team of teams) {
    const item = document.createElement("li");
    const swatch = document.createElement("span");
    swatch.className = "team-goals-streamgraph-swatch";
    swatch.style.backgroundColor = createTeamColor(team.teamId);
    swatch.setAttribute("aria-hidden", "true");
    const name = document.createElement("span");
    name.textContent = team.teamName;
    item.append(swatch, name);
    legend.append(item);
  }
  container.append(legend);
}

function renderAxes(svg, matchdays, width, tickPosition) {
  const xStart = MARGINS.left;
  const xEnd = width - MARGINS.right;
  const yStart = MARGINS.top;
  const yEnd = HEIGHT - MARGINS.bottom;
  svg.append(createSvgElement("line", {
    x1: xStart, y1: yEnd, x2: xEnd, y2: yEnd, class: "streamgraph-axis",
  }));
  for (let index = 0; index < matchdays.length; index += 1) {
    const x = tickPosition(index);
    svg.append(createSvgElement("line", {
      x1: x, y1: yEnd, x2: x, y2: yEnd + 5, class: "streamgraph-axis",
    }));
    svg.append(createSvgElement("text", {
      x, y: yEnd + 24, "text-anchor": "middle", class: "streamgraph-tick",
    }, String(matchdays[index])));
  }
  svg.append(createSvgElement("text", {
    x: (xStart + xEnd) / 2,
    y: HEIGHT - 8,
    "text-anchor": "middle",
    class: "streamgraph-axis-label",
  }, "Matchday"));
  svg.append(createSvgElement("text", {
    x: 16,
    y: (yStart + yEnd) / 2,
    transform: `rotate(-90 16 ${(yStart + yEnd) / 2})`,
    "text-anchor": "middle",
    class: "streamgraph-axis-label",
  }, "Goals (band thickness)"));
}

export function renderTeamGoalsStreamgraph(chartHost, chartData) {
  let disposed = false;
  let observer;
  let renderedWidth = null;

  function render() {
    if (disposed) return;
    const width = Math.max(360, Math.round(chartHost.clientWidth || 640));
    if (width === renderedWidth) return;
    renderedWidth = width;
    chartHost.replaceChildren();
    const description = document.createElement("p");
    description.id = "venue-group-goals-description";
    description.className = "visually-hidden";
    description.textContent = chartData.accessibleDescription;
    chartHost.append(description);

    const { teams, matchdays, points, dataRows } = chartData;
    if (!teams.length || !matchdays.length || !chartData.hasScoredGoals) {
      const empty = document.createElement("p");
      empty.className = "team-goals-empty";
      empty.textContent = !matchdays.length
        ? "No numbered matchdays are available for this group."
        : "No goals were scored on the available numbered matchdays.";
      chartHost.append(empty);
      renderLegend(chartHost, teams);
      return;
    }

    const plotWidth = width - MARGINS.left - MARGINS.right;
    const plotHeight = HEIGHT - MARGINS.top - MARGINS.bottom;
    const stackedPoints = points.length === 1 ? [points[0], points[0]] : points;
    const layers = stack()
      .keys(teams.map((_team, index) => String(index)))
      .order(stackOrderInsideOut)
      .offset(stackOffsetWiggle)
      .value((point, key) => point.goals[Number(key)] ?? 0)(stackedPoints);
    const values = layers.flatMap((layer) => layer.flatMap(([bottom, top]) => [bottom, top]));
    const minimum = Math.min(...values);
    const maximum = Math.max(...values);
    const range = maximum - minimum || 1;
    const xPosition = (index) => MARGINS.left
      + (stackedPoints.length === 1 ? plotWidth / 2 : (index / (stackedPoints.length - 1)) * plotWidth);
    const yPosition = (value) => HEIGHT - MARGINS.bottom - ((value - minimum) / range) * plotHeight;
    const svg = createSvgElement("svg", {
      id: "venue-group-goals-streamgraph",
      viewBox: `0 0 ${width} ${HEIGHT}`,
      role: "group",
      "aria-label": `Goals by team in ${chartData.groupName} across numbered matchdays`,
      "aria-describedby": description.id,
      preserveAspectRatio: "xMidYMid meet",
    });

    const areaPath = area()
      .x((_point, index) => xPosition(index))
      .y0((point) => yPosition(point[0]))
      .y1((point) => yPosition(point[1]))
      .curve(curveBasis);
    for (const layer of layers) {
      const team = teams[Number(layer.key)];
      const detail = createTeamDetail(team, dataRows[Number(layer.key)].matchdayGoals);
      const path = createSvgElement("path", {
        d: areaPath(layer) || "",
        fill: createTeamColor(team.teamId),
        stroke: "#ffffff",
        "stroke-width": 0.75,
        class: "team-goals-stream-layer",
        "data-team-id": team.teamId,
        tabindex: 0,
        focusable: true,
        role: "img",
        "aria-label": detail,
      });
      path.append(createSvgElement("title", {}, detail));
      svg.append(path);
    }
    const tickPosition = (index) => matchdays.length === 1
      ? MARGINS.left + plotWidth / 2
      : xPosition(index);
    renderAxes(svg, matchdays, width, tickPosition);
    chartHost.append(svg);
    renderLegend(chartHost, teams);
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
