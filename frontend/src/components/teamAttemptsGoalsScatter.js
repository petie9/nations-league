const SVG_NS = "http://www.w3.org/2000/svg";
const bounds = { left: 72, right: 680, top: 28, bottom: 300 };

function svgElement(tag, attributes = {}, text) {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  if (text !== undefined) element.textContent = text;
  return element;
}

function closestRegion(point, positions) {
  let polygon = [
    { x: 42, y: 4 }, { x: 710, y: 4 },
    { x: 710, y: 330 }, { x: 42, y: 330 },
  ];
  for (const other of positions) {
    if (other === point) continue;
    const dx = other.x - point.x;
    const dy = other.y - point.y;
    if (dx === 0 && dy === 0) continue;
    const midX = (point.x + other.x) / 2;
    const midY = (point.y + other.y) / 2;
    const distance = (vertex) => (vertex.x - midX) * dx + (vertex.y - midY) * dy;
    const clipped = [];
    for (let i = 0; i < polygon.length; i++) {
      const current = polygon[i];
      const previous = polygon[(i + polygon.length - 1) % polygon.length];
      const currentDistance = distance(current);
      const previousDistance = distance(previous);
      if ((currentDistance <= 0) !== (previousDistance <= 0)) {
        const ratio = previousDistance / (previousDistance - currentDistance);
        clipped.push({
          x: previous.x + ratio * (current.x - previous.x),
          y: previous.y + ratio * (current.y - previous.y),
        });
      }
      if (currentDistance <= 0) clipped.push(current);
    }
    polygon = clipped;
    if (!polygon.length) break;
  }
  return polygon.map((vertex) => `${vertex.x},${vertex.y}`).join(" ");
}

function axisMaximum(value) {
  const exact = String(value);
  if (exact.length <= 9) return exact;
  const compact = value.toExponential(2);
  return Number(compact) === value ? compact : `≈${compact}`;
}

export function renderTeamAttemptsGoalsScatter(host, model) {
  const svg = svgElement("svg", {
    viewBox: "-32 -32 784 419",
    class: "attempts-goals-svg",
    role: "group",
    "aria-label": "Team attempts and goals scatter plot",
  });
  const x = (value) => bounds.left + (value / model.xMax) * (bounds.right - bounds.left);
  const y = (value) => bounds.bottom - (value / model.yMax) * (bounds.bottom - bounds.top);
  svg.append(
    svgElement("line", { x1: bounds.left, y1: bounds.bottom, x2: bounds.right, y2: bounds.bottom, class: "scatter-axis" }),
    svgElement("line", { x1: bounds.left, y1: bounds.top, x2: bounds.left, y2: bounds.bottom, class: "scatter-axis" }),
    svgElement("text", { x: bounds.left, y: 322, "text-anchor": "middle" }, "0"),
    svgElement("text", {
      x: bounds.right, y: 322, "text-anchor": "end",
      "aria-label": `Maximum attempts: ${model.xMax}`,
    }, axisMaximum(model.xMax)),
    svgElement("text", { x: 60, y: bounds.bottom, "text-anchor": "end" }, "0"),
    svgElement("text", {
      x: bounds.left, y: 14, "text-anchor": "start",
      "aria-label": `Maximum goals: ${model.yMax}`,
    }, axisMaximum(model.yMax)),
    svgElement("text", { x: 376, y: 348, "text-anchor": "middle", class: "scatter-axis-label" }, "Attempts"),
    svgElement("text", { x: 16, y: 164, transform: "rotate(-90 16 164)", "text-anchor": "middle", class: "scatter-axis-label" }, "Goals"),
  );
  const details = document.createElement("div");
  details.className = "attempts-goals-details";
  details.setAttribute("aria-live", "polite");
  details.textContent = "Select or focus a point to see team details.";
  const positionsByCoordinate = new Map();
  for (const group of model.groups) {
    const pointX = x(group.attempts);
    const pointY = y(group.goals);
    const key = `${pointX},${pointY}`;
    if (!positionsByCoordinate.has(key)) {
      positionsByCoordinate.set(key, { x: pointX, y: pointY, teams: [] });
    }
    positionsByCoordinate.get(key).teams.push(...group.teams);
  }
  const positions = [...positionsByCoordinate.values()];
  for (const position of positions) {
    const description = position.teams.map((point) => (
      `${point.team.teamName}: ${point.attempts} attempts, ${point.goals} goals`
    ));
    for (const point of position.teams) {
      svg.append(svgElement("circle", {
        cx: x(point.attempts), cy: y(point.goals), r: 6,
        class: "attempts-goals-point", "data-team-id": point.team.teamId, "aria-hidden": "true",
      }));
    }
    if (position.teams.length > 1) {
      const nearRight = position.x > bounds.right - 30;
      svg.append(svgElement("text", {
        x: position.x + (nearRight ? -10 : 10),
        y: Math.max(bounds.top + 18, position.y - 9),
        "text-anchor": nearRight ? "end" : "start",
        class: "scatter-count", "aria-hidden": "true",
      }, position.teams.length));
    }
    const target = svgElement("polygon", {
      points: closestRegion(position, positions), class: "attempts-goals-target",
      "data-team-ids": position.teams.map((point) => point.team.teamId).join(","),
      tabindex: 0, role: "button", "aria-label": description.join("; "),
    });
    const show = () => {
      const list = document.createElement("ul");
      for (const text of description) {
        const item = document.createElement("li");
        item.textContent = text;
        list.append(item);
      }
      details.replaceChildren(list);
    };
    target.addEventListener("pointerenter", show);
    target.addEventListener("focus", show);
    target.addEventListener("click", show);
    target.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        show();
      }
    });
    svg.append(target);
  }
  host.replaceChildren(svg, details);
  return () => host.replaceChildren();
}
