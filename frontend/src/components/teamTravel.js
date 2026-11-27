import { createTravelModel } from "../utils/teamTravel.js";

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

export function renderTeamTravel(container, journey) {
  const model = createTravelModel(journey);
  const summary = node("p", "travel-summary", model.summary);
  const note = node("p", "travel-note", "All completed matches. Estimated shortest surface distances use approximate host-city coordinates, not actual routes.");
  const timeline = node("ol", "travel-timeline");
  timeline.setAttribute("aria-label", "Estimated journey legs");
  for (const leg of model.legs) {
    const item = node("li", "travel-leg");
    item.append(node("span", "travel-leg-route", leg.from === leg.to ? leg.from : `${leg.from} → ${leg.to}`));
    const track = node("span", `travel-leg-track${leg.status === "unavailable" ? " is-unavailable" : ""}`);
    track.setAttribute("aria-hidden", "true");
    const fill = node("span", "travel-leg-fill");
    fill.style.width = `${leg.percentage}%`;
    track.append(fill);
    item.append(track, node("strong", "travel-leg-value", leg.distanceLabel));
    timeline.append(item);
  }
  const table = node("table", "travel-table");
  table.append(node("caption", "", "Journey stops and estimated distances"));
  const header = document.createElement("thead");
  const headerRow = document.createElement("tr");
  for (const label of ["From", "To", "Distance"]) {
    const th = node("th", "", label);
    th.scope = "col";
    headerRow.append(th);
  }
  header.append(headerRow);
  const body = document.createElement("tbody");
  for (const leg of model.legs) {
    const row = document.createElement("tr");
    for (const value of [leg.from, leg.to, leg.distanceLabel]) row.append(node("td", "", value));
    body.append(row);
  }
  table.append(header, body);
  const tableScroll = node("div", "table-scroll");
  tableScroll.append(table);
  const stops = node("ol", "travel-stops");
  for (const block of model.blocks) stops.append(node("li", "", block));
  const stopTitle = node("h3", "", "Match venues");
  const content = [summary, note, stopTitle, stops];
  if (model.legs.length) content.push(timeline, tableScroll);
  else content.push(node("p", "empty-state", "At least two completed matches are needed to estimate a journey."));
  container.replaceChildren(...content);
}
