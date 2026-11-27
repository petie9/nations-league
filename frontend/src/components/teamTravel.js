function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

export function renderTeamTravel(container, model, onSelectLeg) {
  const summary = node("p", "travel-summary", model.summary);
  const note = node("p", "travel-note", "Estimated city-to-city distances, not actual routes.");
  const selected = node("p", "travel-selected-leg");
  selected.setAttribute("aria-live", "polite");
  const legControls = node("div", "travel-leg-controls");
  legControls.setAttribute("aria-label", "Journey legs");
  const buttons = [];
  function selectLeg(leg) {
    for (const button of buttons) button.setAttribute("aria-pressed", String(Number(button.dataset.index) === leg.index));
    selected.textContent = `Leg ${leg.index + 1}: ${leg.distanceLabel}`;
    onSelectLeg(leg.index);
  }
  for (const leg of model.legs) {
    const button = node("button", "travel-leg-button", `${leg.index + 1} · ${leg.distanceLabel}`);
    button.type = "button";
    button.dataset.index = String(leg.index);
    button.setAttribute("aria-label", `Leg ${leg.index + 1}: ${leg.distanceLabel}`);
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => selectLeg(leg));
    buttons.push(button);
    legControls.append(button);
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
  const details = node("details", "travel-details");
  details.append(node("summary", "", "Journey details"), stops, tableScroll);
  container.replaceChildren(summary, note, legControls, selected, details);
  if (model.legs.length) selectLeg(model.legs[0]);
  else selected.textContent = "At least two completed matches are needed.";
}
