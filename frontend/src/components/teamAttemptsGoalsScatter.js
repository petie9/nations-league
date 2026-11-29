import { formatShotConversion } from "../utils/overview.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const bounds = { left: 72, right: 680, top: 28, bottom: 300 };
const targetRadius = 20;

function svgElement(tag, attributes = {}, text) {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  if (text !== undefined) element.textContent = text;
  return element;
}

function closestRegion(point, positions) {
  let polygon = [
    { x: point.x - targetRadius, y: point.y - targetRadius },
    { x: point.x + targetRadius, y: point.y - targetRadius },
    { x: point.x + targetRadius, y: point.y + targetRadius },
    { x: point.x - targetRadius, y: point.y + targetRadius },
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
  details.setAttribute("tabindex", "0");
  details.hidden = true;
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
  const focusRing = svgElement("circle", {
    class: "attempts-goals-focus-ring", r: 10, "aria-hidden": "true",
  });
  let activePosition;
  const positionDetails = () => {
    if (details.hidden || !activePosition) return;
    const matrix = svg.getScreenCTM();
    const hostRect = host.getBoundingClientRect();
    const detailRect = details.getBoundingClientRect();
    const point = new DOMPoint(activePosition.x, activePosition.y).matrixTransform(matrix);
    const left = point.x - hostRect.left;
    const top = point.y - hostRect.top;
    const x = Math.max(0, Math.min(hostRect.width - detailRect.width, left + 12));
    const above = top - detailRect.height - 12;
    const y = above >= 0 ? above : Math.min(hostRect.height - detailRect.height, top + 12);
    details.style.left = `${x}px`;
    details.style.top = `${Math.max(0, y)}px`;
  };
  for (const position of positions) {
    position.description = position.teams.map((point) => (
      `${point.team.teamName}: ${point.attempts} attempts, ${point.goals} goals, ${formatShotConversion(point.goals, point.attempts)} conversion`
    ));
  }
  for (const position of positions) {
    const description = position.description;
    const shared = position.teams.length > 1;
    const marker = svgElement("circle", {
      cx: position.x, cy: position.y, r: 6,
      class: `attempts-goals-point${shared ? " is-shared" : ""}`,
      "data-team-ids": position.teams.map((point) => point.team.teamId).join(" "),
      "aria-hidden": "true",
    });
    svg.append(marker);
    const target = svgElement("polygon", {
      points: closestRegion(position, positions), class: "attempts-goals-target",
      "data-team-ids": position.teams.map((point) => point.team.teamId).join(","),
      tabindex: 0, role: "button",
      "aria-label": `${shared ? `Shared position, ${position.teams.length} teams` : "One team"}: ${description.join("; ")}`,
    });
    const show = (nearby, mode) => {
      const list = document.createElement("ul");
      for (const other of nearby) {
        for (const text of other.description) {
          const item = document.createElement("li");
          item.textContent = text;
          list.append(item);
        }
      }
      details.replaceChildren(list);
      details.hidden = false;
      details.dataset.mode = mode;
      activePosition = position;
      positionDetails();
    };
    const showNearby = () => {
      return positions.filter((other) => (
        Math.hypot(other.x - position.x, other.y - position.y) <= targetRadius
      ));
    };
    target.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") show(showNearby(), "pointer");
    });
    target.addEventListener("focus", () => {
      focusRing.setAttribute("cx", position.x);
      focusRing.setAttribute("cy", position.y);
      focusRing.classList.add("is-visible");
      show([position], "focus");
    });
    target.addEventListener("blur", () => focusRing.classList.remove("is-visible"));
    target.addEventListener("click", (event) => {
      show(showNearby(), event.pointerType === "touch" ? "touch" : "pointer");
    });
    target.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        show([position], "focus");
      }
    });
    svg.append(target);
  }
  svg.append(focusRing);
  host.replaceChildren(svg, details);
  const hide = () => { details.hidden = true; };
  const onPointerLeave = (event) => {
    if (event.pointerType === "mouse" && details.dataset.mode === "pointer") hide();
  };
  const onFocusOut = (event) => {
    if (details.dataset.mode === "focus" && !host.contains(event.relatedTarget)) hide();
  };
  const onKeyDown = (event) => {
    if (event.key === "Escape") hide();
  };
  const dismissOutside = (event) => {
    if (!host.contains(event.target) || (svg.contains(event.target) && !event.target.classList.contains("attempts-goals-target"))) hide();
  };
  host.addEventListener("pointerleave", onPointerLeave);
  host.addEventListener("focusout", onFocusOut);
  host.addEventListener("keydown", onKeyDown);
  document.addEventListener("pointerdown", dismissOutside);
  window.addEventListener("resize", positionDetails);
  return () => {
    host.removeEventListener("pointerleave", onPointerLeave);
    host.removeEventListener("focusout", onFocusOut);
    host.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("pointerdown", dismissOutside);
    window.removeEventListener("resize", positionDetails);
    host.replaceChildren();
  };
}
